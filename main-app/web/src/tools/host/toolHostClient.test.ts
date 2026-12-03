import { describe, expect, it, vi } from 'vitest';
import { HOST_UNAVAILABLE, listSharedSvgs, runToolAction, toolEntryUrl, ToolHostError } from './toolHostClient';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('toolHostClient', () => {
  it('builds the hosted entry URL', () => {
    expect(toolEntryUrl('study-tracking-tools')).toBe('/tools/study-tracking-tools/');
  });

  it('lists shared SVGs', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(json(200, { svgs: ['a.svg', 'b.svg'] }));
    await expect(listSharedSvgs(fetchFn)).resolves.toEqual(['a.svg', 'b.svg']);
    expect(fetchFn).toHaveBeenCalledWith('/api/shared/assets', undefined);
  });

  it('posts an action with its input and returns output and entry', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(json(200, { ok: true, output: 'done', entry: '/tools/study-tracking-tools/' }));
    const result = await runToolAction('study-tracking-tools', 'parse-one', { svg: 'a.svg' }, fetchFn);
    expect(result).toEqual({ output: 'done', entry: '/tools/study-tracking-tools/' });
    const [url, init] = fetchFn.mock.calls[0] ?? [];
    expect(url).toBe('/api/tools/study-tracking-tools/actions/parse-one');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(JSON.stringify({ svg: 'a.svg' }));
  });

  it('surfaces the server error message', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(json(400, { error: 'choose an SVG' }));
    await expect(runToolAction('t', 'parse-one', { svg: 'x.svg' }, fetchFn)).rejects.toThrow('choose an SVG');
  });

  it('reports the host as unavailable on network errors and non-JSON answers', async () => {
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(listSharedSvgs(offline)).rejects.toThrow(HOST_UNAVAILABLE);

    const staticServer = vi.fn<typeof fetch>().mockResolvedValue(new Response('<html></html>', { status: 404 }));
    await expect(runToolAction('t', 'parse-all', null, staticServer)).rejects.toBeInstanceOf(ToolHostError);
  });
});
