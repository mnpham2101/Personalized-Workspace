import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import http from 'node:http';
import { fillPlaceholders } from './manifest.ts';
import type { ToolManifest } from './manifest.ts';

const HEALTH_TIMEOUT_MS = 20_000;
const COMMAND_TIMEOUT_MS = 120_000;
const OUTPUT_LIMIT = 8_000;

export interface CommandResult {
  readonly output: string;
}

/**
 * Runs a manifest command from the tool's folder, without a shell, and collects its output.
 * `useShell` is only for the manifest's static build command on Windows, where npm is a .cmd file
 * that Node refuses to spawn directly; it never receives user input.
 */
export function runCommand(command: readonly string[], cwd: string, useShell = false): Promise<CommandResult> {
  const [file, ...args] = command;
  if (file === undefined) return Promise.reject(new Error('empty command'));
  return new Promise((resolve, reject) => {
    const child = useShell
      ? spawn(command.join(' '), { cwd, shell: true, windowsHide: true })
      : spawn(file, args, { cwd, windowsHide: true, env: { ...process.env, PYTHONUNBUFFERED: '1' } });
    let output = '';
    const collect = (chunk: Buffer) => {
      output = (output + chunk.toString()).slice(-OUTPUT_LIMIT);
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`"${command.join(' ')}" timed out`));
    }, COMMAND_TIMEOUT_MS);
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ output: output.trim() });
      else reject(new Error(`"${command.join(' ')}" exited with code ${String(code)}\n${output.trim()}`));
    });
  });
}

function isHealthy(port: number, healthPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: healthPath, timeout: 1_000 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('timeout', () => {
      req.destroy();
    });
    req.on('error', () => {
      resolve(false);
    });
  });
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/** Starts tool servers on demand (TL-TR.3) and stops the ones it started (TL-TR.7). */
export class ToolProcesses {
  private readonly children = new Map<string, ChildProcess>();
  private readonly starting = new Map<string, Promise<void>>();

  isRunning(manifest: ToolManifest): Promise<boolean> {
    return isHealthy(manifest.port, manifest.health);
  }

  /** Resolves once the tool answers its health check. Concurrent callers share one start. */
  ensureRunning(manifest: ToolManifest): Promise<void> {
    const pending = this.starting.get(manifest.id);
    if (pending) return pending;
    const start = this.start(manifest).finally(() => {
      this.starting.delete(manifest.id);
    });
    this.starting.set(manifest.id, start);
    return start;
  }

  stopAll(): void {
    for (const child of this.children.values()) child.kill();
    this.children.clear();
  }

  private async start(manifest: ToolManifest): Promise<void> {
    if (await this.isRunning(manifest)) return;

    if (manifest.build.length > 0) {
      console.info(`[tool-host] building ${manifest.id}…`);
      await runCommand(manifest.build, manifest.dir, process.platform === 'win32');
    }

    const [file, ...args] = fillPlaceholders(manifest.serve, { port: String(manifest.port) });
    if (file === undefined) throw new Error(`${manifest.id}: empty serve command`);
    console.info(`[tool-host] starting ${manifest.id} on 127.0.0.1:${manifest.port}`);
    const child = spawn(file, args, {
      cwd: manifest.dir,
      windowsHide: true,
      env: { ...process.env, PYTHONUNBUFFERED: '1' },
    });
    this.children.set(manifest.id, child);

    const state: { log: string; exited: string | null } = { log: '', exited: null };
    const collect = (chunk: Buffer) => {
      state.log = (state.log + chunk.toString()).slice(-OUTPUT_LIMIT);
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', (error) => {
      state.exited = error.message;
    });
    child.on('exit', (code) => {
      state.exited ??= `exited with code ${String(code)}`;
      if (this.children.get(manifest.id) === child) this.children.delete(manifest.id);
    });

    const deadline = Date.now() + HEALTH_TIMEOUT_MS;
    while (Date.now() < deadline) {
      if (state.exited !== null) throw new Error(`${manifest.id} ${state.exited}\n${state.log.trim()}`);
      if (await this.isRunning(manifest)) return;
      await sleep(250);
    }
    child.kill();
    throw new Error(
      `${manifest.id} did not answer ${manifest.health} within ${HEALTH_TIMEOUT_MS / 1000}s\n${state.log.trim()}`,
    );
  }
}
