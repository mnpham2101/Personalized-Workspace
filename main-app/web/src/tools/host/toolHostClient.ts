/** Browser client for the main app's tool host API (docs/requirements-tools-shared.md, TL-TR). */

export interface ToolActionResult {
  readonly output: string;
  readonly entry: string;
}

export class ToolHostError extends Error {
  override readonly name = 'ToolHostError';
}

export const HOST_UNAVAILABLE =
  'The tool host is not available. Start the main app with "npm run dev" or "npm run preview".';

export const toolEntryUrl = (toolId: string): string => `/tools/${toolId}/`;

type FetchFn = typeof fetch;

async function requestJson(fetchFn: FetchFn, url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetchFn(url, init);
  } catch {
    throw new ToolHostError(HOST_UNAVAILABLE);
  }
  const isJson = (res.headers.get('content-type') ?? '').includes('application/json');
  if (!isJson) throw new ToolHostError(HOST_UNAVAILABLE);
  const body = (await res.json()) as Record<string, unknown>;
  if (!res.ok) {
    throw new ToolHostError(typeof body.error === 'string' ? body.error : `Request failed (${res.status})`);
  }
  return body;
}

/** SVG file names in `tools/shared-assets/`. */
export async function listSharedSvgs(fetchFn: FetchFn = fetch): Promise<readonly string[]> {
  const body = await requestJson(fetchFn, '/api/shared/assets');
  const svgs = body.svgs;
  return Array.isArray(svgs) ? svgs.filter((s): s is string => typeof s === 'string') : [];
}

/** Runs a tool's manifest action; the host also makes sure the tool is running afterwards. */
export async function runToolAction(
  toolId: string,
  action: string,
  input: { readonly svg: string } | null = null,
  fetchFn: FetchFn = fetch,
): Promise<ToolActionResult> {
  const body = await requestJson(fetchFn, `/api/tools/${encodeURIComponent(toolId)}/actions/${encodeURIComponent(action)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input ?? {}),
  });
  return {
    output: typeof body.output === 'string' ? body.output : '',
    entry: typeof body.entry === 'string' ? body.entry : toolEntryUrl(toolId),
  };
}
