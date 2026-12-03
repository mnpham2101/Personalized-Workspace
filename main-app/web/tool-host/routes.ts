import path from 'node:path';

export type Route =
  | { readonly kind: 'list-tools' }
  | { readonly kind: 'list-assets' }
  | { readonly kind: 'action'; readonly toolId: string; readonly action: string }
  | { readonly kind: 'tool-redirect'; readonly toolId: string }
  | { readonly kind: 'tool-proxy'; readonly toolId: string; readonly path: string }
  | { readonly kind: 'none' };

const ACTION = /^\/api\/tools\/([a-z0-9-]+)\/actions\/([a-z0-9-]+)$/;
const TOOL = /^\/tools\/([a-z0-9-]+)(\/.*)?$/;

/** Maps a request to a tool-host route; anything else falls through to Vite. */
export function matchRoute(method: string, url: string): Route {
  const queryAt = url.indexOf('?');
  const pathname = queryAt === -1 ? url : url.slice(0, queryAt);
  const query = queryAt === -1 ? '' : url.slice(queryAt);

  if (method === 'GET' && pathname === '/api/tools') return { kind: 'list-tools' };
  if (method === 'GET' && pathname === '/api/shared/assets') return { kind: 'list-assets' };

  const action = ACTION.exec(pathname);
  if (action?.[1] && action[2]) {
    return method === 'POST' ? { kind: 'action', toolId: action[1], action: action[2] } : { kind: 'none' };
  }

  const tool = TOOL.exec(pathname);
  if (tool?.[1]) {
    const rest = tool[2];
    if (rest === undefined) return { kind: 'tool-redirect', toolId: tool[1] };
    return { kind: 'tool-proxy', toolId: tool[1], path: rest + query };
  }
  return { kind: 'none' };
}

/** True only for a bare file name that is in the list of files that really exist. */
export function isKnownAssetName(name: unknown, available: readonly string[]): name is string {
  return typeof name === 'string' && name === path.basename(name) && available.includes(name);
}

export const toolEntry = (toolId: string): string => `/tools/${toolId}/`;
