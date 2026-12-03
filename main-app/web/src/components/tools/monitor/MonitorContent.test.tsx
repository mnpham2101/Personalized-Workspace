import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MONITOR_APPS } from './apps';
import { MonitorContent } from './MonitorContent';

const MORNING = new Date(2026, 11, 3, 9, 5);

describe('MonitorContent', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders greeting, clock and long date for a fixed time', () => {
    render(<MonitorContent now={MORNING} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Good morning' })).toBeInTheDocument();
    expect(screen.getByText(/^9:05\sAM$/)).toBeInTheDocument();
    expect(screen.getByText('Thursday, December 3, 2026')).toBeInTheDocument();
    expect(screen.getByText('SyncLife')).toBeInTheDocument();
    expect(screen.getByTestId('scene-crop')).toBeInTheDocument();
  });

  it('renders every dock app as an unpressed button', () => {
    render(<MonitorContent now={MORNING} />);
    const dock = screen.getByRole('navigation', { name: 'Tools' });
    expect(dock).toBeInTheDocument();
    for (const app of MONITOR_APPS) {
      expect(screen.getByRole('button', { name: app.label })).toHaveAttribute('aria-pressed', 'false');
    }
    expect(screen.getAllByRole('button')).toHaveLength(MONITOR_APPS.length);
  });

  it('selects a tile and announces it politely', async () => {
    render(<MonitorContent now={MORNING} />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toBeEmptyDOMElement();

    await userEvent.click(screen.getByRole('button', { name: 'Task Board' }));
    expect(status).toHaveTextContent('Task Board will open here soon.');
    expect(screen.getByRole('button', { name: 'Task Board' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(status).toHaveTextContent('Settings will open here soon.');
    expect(screen.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Task Board' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('ticks a live clock every 30 seconds when no time is given', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 3, 11, 59, 45));
    const { unmount } = render(<MonitorContent />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good morning');

    act(() => {
      vi.setSystemTime(new Date(2026, 11, 3, 12, 0, 15));
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good afternoon');

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
