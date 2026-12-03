// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fillPlaceholders, loadManifests, parseManifest } from './manifest.ts';
import { isKnownAssetName, matchRoute } from './routes.ts';

const VALID = {
  id: 'study-tracking-tools',
  name: 'Study Tracker',
  port: 8765,
  build: ['npm', 'run', 'build'],
  serve: ['python', 'demo/server.py', '--port', '{port}'],
  health: '/api/list',
  actions: {
    'parse-one': { label: 'Parse one', input: 'svg', command: ['python', 'p.py', '{assets}/{svg}'] },
    'parse-all': { label: 'Parse all', command: ['python', 'p.py', '--all'] },
  },
};
const DIR = path.join('tools', 'study-tracking-tools');

describe('parseManifest', () => {
  it('accepts a valid manifest', () => {
    const m = parseManifest(VALID, DIR);
    expect(m.id).toBe('study-tracking-tools');
    expect(m.actions.map((a) => [a.id, a.input])).toEqual([
      ['parse-one', 'svg'],
      ['parse-all', null],
    ]);
  });

  it.each([
    ['id differs from folder', { ...VALID, id: 'other-tool' }],
    ['bad port', { ...VALID, port: 80 }],
    ['serve not a list', { ...VALID, serve: 'python demo/server.py' }],
    ['health not a path', { ...VALID, health: 'api/list' }],
    ['unknown input kind', { ...VALID, actions: { x: { label: 'X', input: 'file', command: ['a'] } } }],
    ['empty command', { ...VALID, actions: { x: { label: 'X', command: [] } } }],
  ])('rejects: %s', (_name, raw) => {
    expect(() => parseManifest(raw, DIR)).toThrow();
  });
});

describe('fillPlaceholders', () => {
  it('fills known placeholders', () => {
    expect(fillPlaceholders(['{assets}/{svg}', '--port', '{port}'], { assets: '/a', svg: 'x.svg', port: '1' })).toEqual([
      '/a/x.svg',
      '--port',
      '1',
    ]);
  });

  it('refuses unknown placeholders', () => {
    expect(() => fillPlaceholders(['{nope}'], {})).toThrow(/unknown placeholder/);
  });
});

describe('matchRoute', () => {
  it.each([
    ['GET', '/api/tools', { kind: 'list-tools' }],
    ['GET', '/api/shared/assets', { kind: 'list-assets' }],
    ['POST', '/api/tools/study-tracking-tools/actions/parse-all', { kind: 'action', toolId: 'study-tracking-tools', action: 'parse-all' }],
    ['GET', '/api/tools/study-tracking-tools/actions/parse-all', { kind: 'none' }],
    ['GET', '/tools/study-tracking-tools', { kind: 'tool-redirect', toolId: 'study-tracking-tools' }],
    ['GET', '/tools/study-tracking-tools/', { kind: 'tool-proxy', toolId: 'study-tracking-tools', path: '/' }],
    [
      'GET',
      '/tools/study-tracking-tools/api/markdown?file=a.md',
      { kind: 'tool-proxy', toolId: 'study-tracking-tools', path: '/api/markdown?file=a.md' },
    ],
    ['GET', '/src/main.tsx', { kind: 'none' }],
    ['GET', '/tools/../etc', { kind: 'none' }],
  ])('%s %s', (method, url, expected) => {
    expect(matchRoute(method, url)).toEqual(expected);
  });
});

describe('isKnownAssetName', () => {
  const available = ['AI-study-roadmap.svg'];
  it.each([
    ['AI-study-roadmap.svg', true],
    ['../AI-study-roadmap.svg', false],
    ['missing.svg', false],
    [42, false],
  ])('%s → %s', (name, expected) => {
    expect(isKnownAssetName(name, available)).toBe(expected);
  });
});

describe('loadManifests', () => {
  let root: string | undefined;
  afterEach(async () => {
    if (root) await rm(root, { recursive: true, force: true });
  });

  it('loads valid manifests and skips folders without or with invalid tool.json', async () => {
    root = await mkdtemp(path.join(os.tmpdir(), 'tool-host-'));
    await mkdir(path.join(root, 'study-tracking-tools'));
    await writeFile(path.join(root, 'study-tracking-tools', 'tool.json'), JSON.stringify(VALID));
    await mkdir(path.join(root, 'shared-assets'));
    await mkdir(path.join(root, 'broken-tool'));
    await writeFile(path.join(root, 'broken-tool', 'tool.json'), '{ not json');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const manifests = await loadManifests(root);
    expect(manifests.map((m) => m.id)).toEqual(['study-tracking-tools']);
    expect(warn).toHaveBeenCalledOnce();
  });
});
