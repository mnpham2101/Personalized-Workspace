import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HOST_UNAVAILABLE } from '@/tools/host/toolHostClient';
import { AppsPane, summariseParseAll } from './AppsPane';
import { TabletContent } from './TabletContent';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

describe('AppsPane', () => {
  it('is reached from the Apps button at the top of the tablet rail', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    const rail = screen.getByRole('navigation', { name: 'Study Plans' });
    await user.click(within(rail).getByRole('button', { name: 'Study Plans' }));
    expect(screen.getByRole('heading', { name: 'Study Plans' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Study Tracker' })).toBeInTheDocument();
  });

  it('opens the Study Tracker in a new tab on the main app port', () => {
    render(<AppsPane />);
    const link = screen.getByRole('link', { name: /open study tracker in a new tab/i });
    expect(link).toHaveAttribute('href', '/tools/study-tracking-tools/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('parses one chosen SVG and reports the result with an open link', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(json({ svgs: ['AI-study-roadmap.svg', 'secure-boot.svg'] }))
      .mockResolvedValueOnce(json({ ok: true, output: '', entry: '/tools/study-tracking-tools/' }));
    render(<AppsPane />);

    const toggle = screen.getByRole('button', { name: 'Parse one study plan (SVG)…' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const list = await screen.findByRole('list', { name: 'SVG study plans' });
    await user.click(within(list).getByRole('button', { name: 'secure-boot.svg' }));

    expect(await screen.findByText(/secure-boot\.svg → secure-boot\.md/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open it ↗' })).toHaveAttribute('href', '/tools/study-tracking-tools/');
    const [url, init] = fetchMock.mock.calls[1] ?? [];
    expect(url).toBe('/api/tools/study-tracking-tools/actions/parse-one');
    expect(init?.body).toBe(JSON.stringify({ svg: 'secure-boot.svg' }));
  });

  it('parses all SVGs and summarises the output', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(
      json({ ok: true, output: 'Parsing…\n  a.svg -> a.md\n  b.svg -> b.md', entry: '/tools/study-tracking-tools/' }),
    );
    render(<AppsPane />);
    await user.click(screen.getByRole('button', { name: 'Parse all study plans' }));
    expect(await screen.findByText(/Parsed 2 study plans\. Study Tracker is ready\./)).toBeInTheDocument();
  });

  it('disables actions while one is running', async () => {
    const user = userEvent.setup();
    let finish: (r: Response) => void = () => undefined;
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
    );
    render(<AppsPane />);
    await user.click(screen.getByRole('button', { name: 'Parse all study plans' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Parsing all study plans/);
    expect(screen.getByRole('button', { name: 'Parse all study plans' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Parse one study plan (SVG)…' })).toBeDisabled();
    finish(json({ ok: true, output: '', entry: '/tools/study-tracking-tools/' }));
    expect(await screen.findByText(/Study Tracker is ready/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Parse all study plans' })).toBeEnabled();
  });

  it('explains when the tool host is not available', async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    render(<AppsPane />);
    await user.click(screen.getByRole('button', { name: 'Parse all study plans' }));
    expect(await screen.findByText(HOST_UNAVAILABLE)).toBeInTheDocument();
  });
});

describe('summariseParseAll', () => {
  it.each([
    ['  a.svg -> a.md', 'Parsed 1 study plan.'],
    ['  a.svg -> a.md\n  b.svg FAILED: bad', 'Parsed 1 study plan, 1 failed.'],
    ['No SVG files found', 'Parsed 0 study plans.'],
  ])('%j → %s', (output, expected) => {
    expect(summariseParseAll(output)).toBe(expected);
  });
});
