import { readdir } from 'node:fs/promises';
import http from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Connect, Plugin } from 'vite';
import { fillPlaceholders, loadManifests } from './manifest.ts';
import type { ToolManifest } from './manifest.ts';
import { ToolProcesses, runCommand } from './processes.ts';
import { isKnownAssetName, matchRoute, toolEntry } from './routes.ts';

const BODY_LIMIT = 16_384;

export interface ToolHostOptions {
  /** The repository's `tools/` folder. */
  readonly toolsRoot: string;
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk: Buffer) => {
      body += chunk.toString();
      if (body.length > BODY_LIMIT) {
        reject(new HttpError(413, 'request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (body.trim() === '') {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(body) as unknown;
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          resolve(parsed as Record<string, unknown>);
        } else {
          reject(new HttpError(400, 'body must be a JSON object'));
        }
      } catch {
        reject(new HttpError(400, 'body is not valid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function listSvgs(assetsDir: string): Promise<string[]> {
  const entries = await readdir(assetsDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.svg'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
}

function proxy(req: IncomingMessage, res: ServerResponse, manifest: ToolManifest, upstreamPath: string): void {
  const upstream = http.request(
    {
      host: '127.0.0.1',
      port: manifest.port,
      method: req.method,
      path: upstreamPath,
      headers: { ...req.headers, host: `127.0.0.1:${manifest.port}` },
    },
    (upRes) => {
      res.writeHead(upRes.statusCode ?? 502, upRes.headers);
      upRes.pipe(res);
    },
  );
  upstream.on('error', (error) => {
    if (!res.headersSent) sendJson(res, 502, { error: `${manifest.id} is not reachable: ${error.message}` });
    else res.destroy();
  });
  req.pipe(upstream);
}

/** Request handler for the tool host routes (TL-TR); unknown routes go to `next()`. */
export function createToolHostMiddleware(options: ToolHostOptions, processes: ToolProcesses): Connect.NextHandleFunction {
  const assetsDir = path.join(options.toolsRoot, 'shared-assets');
  const markdownsDir = path.join(options.toolsRoot, 'shared-markdowns');

  const findTool = async (toolId: string): Promise<ToolManifest> => {
    const manifest = (await loadManifests(options.toolsRoot)).find((m) => m.id === toolId);
    if (!manifest) throw new HttpError(404, `unknown tool "${toolId}"`);
    return manifest;
  };

  const handle = async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction): Promise<void> => {
    const route = matchRoute(req.method ?? 'GET', req.url ?? '/');
    switch (route.kind) {
      case 'none':
        next();
        return;

      case 'list-tools': {
        const manifests = await loadManifests(options.toolsRoot);
        const tools = await Promise.all(
          manifests.map(async (m) => ({
            id: m.id,
            name: m.name,
            entry: toolEntry(m.id),
            running: await processes.isRunning(m),
            actions: m.actions.map((a) => ({ id: a.id, label: a.label, input: a.input })),
          })),
        );
        sendJson(res, 200, { tools });
        return;
      }

      case 'list-assets':
        sendJson(res, 200, { svgs: await listSvgs(assetsDir) });
        return;

      case 'action': {
        const manifest = await findTool(route.toolId);
        const action = manifest.actions.find((a) => a.id === route.action);
        if (!action) throw new HttpError(404, `${manifest.id} has no action "${route.action}"`);

        const vars: Record<string, string> = {
          assets: assetsDir,
          markdowns: markdownsDir,
          port: String(manifest.port),
        };
        if (action.input === 'svg') {
          const body = await readJsonBody(req);
          if (!isKnownAssetName(body.svg, await listSvgs(assetsDir))) {
            throw new HttpError(400, 'choose one of the SVG files listed by /api/shared/assets');
          }
          vars.svg = body.svg;
          vars.stem = body.svg.replace(/\.svg$/i, '');
        }

        const result = await runCommand(fillPlaceholders(action.command, vars), manifest.dir);
        await processes.ensureRunning(manifest);
        sendJson(res, 200, { ok: true, output: result.output, entry: toolEntry(manifest.id) });
        return;
      }

      case 'tool-redirect':
        res.statusCode = 302;
        res.setHeader('Location', toolEntry(route.toolId));
        res.end();
        return;

      case 'tool-proxy': {
        const manifest = await findTool(route.toolId);
        await processes.ensureRunning(manifest);
        proxy(req, res, manifest, route.path);
        return;
      }
    }
  };

  return (req, res, next) => {
    handle(req, res, next).catch((error: unknown) => {
      const status = error instanceof HttpError ? error.status : 500;
      const message = error instanceof Error ? error.message : String(error);
      if (status === 500) console.error(`[tool-host] ${message}`);
      if (!res.headersSent) sendJson(res, status, { error: message });
    });
  };
}

/**
 * Hosts the tools on the main app's port (TL-TR.2): `/tools/<id>/` is proxied to the tool's own
 * server, which is started on demand and stopped with the main app. Works in `vite` and `vite preview`.
 */
export function toolHost(options: ToolHostOptions): Plugin {
  const processes = new ToolProcesses();
  const middleware = createToolHostMiddleware(options, processes);
  const stop = () => {
    processes.stopAll();
  };
  process.once('exit', stop);

  return {
    name: 'synclife-tool-host',
    configureServer(server) {
      server.middlewares.use(middleware);
      server.httpServer?.once('close', stop);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
      server.httpServer.once('close', stop);
    },
  };
}
