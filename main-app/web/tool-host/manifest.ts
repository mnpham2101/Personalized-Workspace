import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

/** Kinds of user input an action can take; each is validated against files that exist. */
export type ActionInput = 'svg';

export interface ToolAction {
  readonly id: string;
  readonly label: string;
  readonly input: ActionInput | null;
  readonly command: readonly string[];
}

/** A tool's `tool.json` (TL-MF), plus the folder it was loaded from. */
export interface ToolManifest {
  readonly id: string;
  readonly name: string;
  readonly port: number;
  readonly build: readonly string[];
  readonly serve: readonly string[];
  readonly health: string;
  readonly actions: readonly ToolAction[];
  readonly dir: string;
}

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const PLACEHOLDER = /\{([a-z]+)\}/g;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringList(value: unknown, field: string, allowEmpty: boolean): readonly string[] {
  if (!Array.isArray(value) || !value.every((v): v is string => typeof v === 'string' && v.length > 0)) {
    throw new Error(`"${field}" must be a list of non-empty strings`);
  }
  if (!allowEmpty && value.length === 0) throw new Error(`"${field}" must not be empty`);
  return value;
}

function text(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.length === 0) throw new Error(`"${field}" must be a non-empty string`);
  return value;
}

/** Validates raw `tool.json` content. The name of `dir` must equal the manifest id. */
export function parseManifest(raw: unknown, dir: string): ToolManifest {
  if (!isRecord(raw)) throw new Error('manifest must be a JSON object');
  const id = text(raw.id, 'id');
  if (!ID_PATTERN.test(id)) throw new Error(`"id" must be kebab-case, got "${id}"`);
  if (id !== path.basename(dir)) throw new Error(`"id" (${id}) must match the folder name (${path.basename(dir)})`);

  const port = raw.port;
  if (typeof port !== 'number' || !Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('"port" must be an integer between 1024 and 65535');
  }

  const health = text(raw.health, 'health');
  if (!health.startsWith('/')) throw new Error('"health" must start with "/"');

  const rawActions = raw.actions ?? {};
  if (!isRecord(rawActions)) throw new Error('"actions" must be an object');
  const actions = Object.entries(rawActions).map(([actionId, value]): ToolAction => {
    if (!ID_PATTERN.test(actionId)) throw new Error(`action id "${actionId}" must be kebab-case`);
    if (!isRecord(value)) throw new Error(`action "${actionId}" must be an object`);
    const input = value.input ?? null;
    if (input !== null && input !== 'svg') throw new Error(`action "${actionId}" has unknown input ${JSON.stringify(input)}`);
    return {
      id: actionId,
      label: text(value.label, `actions.${actionId}.label`),
      input,
      command: stringList(value.command, `actions.${actionId}.command`, false),
    };
  });

  return {
    id,
    name: text(raw.name, 'name'),
    port,
    build: stringList(raw.build ?? [], 'build', true),
    serve: stringList(raw.serve, 'serve', false),
    health,
    actions,
    dir,
  };
}

/** Reads every `<toolsRoot>/<tool>/tool.json`. Invalid manifests are skipped with a warning. */
export async function loadManifests(toolsRoot: string): Promise<readonly ToolManifest[]> {
  const entries = await readdir(toolsRoot, { withFileTypes: true });
  const manifests: ToolManifest[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(toolsRoot, entry.name);
    let content: string;
    try {
      content = await readFile(path.join(dir, 'tool.json'), 'utf8');
    } catch {
      continue;
    }
    try {
      manifests.push(parseManifest(JSON.parse(content) as unknown, dir));
    } catch (error) {
      console.warn(`[tool-host] skipping ${entry.name}/tool.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return manifests.sort((a, b) => a.id.localeCompare(b.id));
}

/** Replaces `{name}` placeholders. Unknown placeholders are an error, never passed through. */
export function fillPlaceholders(args: readonly string[], vars: Readonly<Record<string, string>>): string[] {
  return args.map((arg) =>
    arg.replace(PLACEHOLDER, (_match, name: string) => {
      const value = vars[name];
      if (value === undefined) throw new Error(`unknown placeholder {${name}}`);
      return value;
    }),
  );
}
