import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { ZoomTargetId } from './scene/hotspots';
import { ZOOM_TARGETS, ZOOM_TARGET_IDS } from './scene/hotspots';
import { TIMELINES } from './state/zoomMachine';

const total = (target: ZoomTargetId, way: 'opening' | 'closing'): number =>
  TIMELINES[target][way].reduce((sum, step) => sum + step.ms, 0);

// userEvent waits on timers that Vitest's fake clock never advances, so events are fired directly.

/** Run timers phase by phase so every phase's effect can schedule the next one. */
async function runPhases(steps: number): Promise<void> {
  for (let i = 0; i < steps + 2; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1400);
    });
  }
}

const main = (): HTMLElement => {
  const el = document.querySelector('main');
  if (!el) throw new Error('no <main>');
  return el;
};

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the desk with four labelled hotspots and the hint', () => {
    render(<App />);
    expect(screen.getByRole('img', { name: /warm wooden desk/i })).toBeInTheDocument();
    for (const id of ZOOM_TARGET_IDS) {
      expect(screen.getByRole('button', { name: ZOOM_TARGETS[id].description })).toBeInTheDocument();
    }
    expect(screen.getByText(/click the calendar, notebook, tablet or monitor/i)).toBeInTheDocument();
  });

  it.each(ZOOM_TARGET_IDS)('%s: zooms in, opens its tool view, and closes with the close button', async (id) => {
    render(<App />);
    const hotspot = screen.getByRole('button', { name: ZOOM_TARGETS[id].description });
    fireEvent.click(hotspot);

    expect(main()).toHaveAttribute('data-zoom-target', id);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await runPhases(TIMELINES[id].opening.length);
    expect(total(id, 'opening')).toBeGreaterThan(0);
    const dialog = screen.getByRole('dialog', { name: ZOOM_TARGETS[id].label });
    expect(dialog).toBeInTheDocument();
    expect(main()).toHaveAttribute('data-zoom-phase', 'open');

    fireEvent.click(screen.getByRole('button', { name: 'Back to desk' }));
    expect(main()).toHaveAttribute('data-zoom-phase', 'leave');
    await runPhases(TIMELINES[id].closing.length);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(main()).toHaveAttribute('data-zoom-phase', 'idle');
  });

  it('closes with Escape', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.monitor.description }));
    await runPhases(TIMELINES.monitor.opening.length);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await runPhases(TIMELINES.monitor.closing.length);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('ignores other hotspots while a zoom is animating', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.tablet.description }));
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.calendar.description }));
    expect(main()).toHaveAttribute('data-zoom-target', 'tablet');
  });

  it('moves the camera towards the monitor while zooming', () => {
    render(<App />);
    const scene = screen.getByTestId('desk-scene');
    expect(scene).toHaveAttribute('data-camera', '1.000');
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.monitor.description }));
    expect(Number(scene.getAttribute('data-camera'))).toBeGreaterThan(1.5);
  });

  it('opens the notebook cover before the camera moves', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.notebook.description }));
    expect(main()).toHaveAttribute('data-zoom-phase', 'prepare');
    expect(screen.getByTestId('desk-scene')).toHaveAttribute('data-camera', '1.000');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(screen.getByTestId('notebook-opening')).toHaveAttribute('data-open', 'true');
  });

  it('flies the calendar from the desk to the centre', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: ZOOM_TARGETS.calendar.description }));
    const flyout = screen.getByTestId('calendar-flyout');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
    expect(flyout).toHaveAttribute('data-pose', 'lifted');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(TIMELINES.calendar.opening[0]?.ms ?? 0);
    });
    expect(flyout).toHaveAttribute('data-pose', 'centre');
  });
});
