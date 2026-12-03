import { describe, expect, it } from 'vitest';
import { ZOOM_TARGET_IDS } from '@/scene/hotspots';
import type { ZoomEvent, ZoomState } from './zoomMachine';
import { INITIAL_ZOOM_STATE, TIMELINES, phaseDuration, zoomReducer } from './zoomMachine';

const run = (state: ZoomState, ...events: ZoomEvent[]): ZoomState => events.reduce(zoomReducer, state);
const advance: ZoomEvent = { type: 'advance' };

describe('zoomReducer', () => {
  it.each(ZOOM_TARGET_IDS)('%s: runs the full opening and closing timeline', (target) => {
    const { opening, closing } = TIMELINES[target];
    let state = zoomReducer(INITIAL_ZOOM_STATE, { type: 'open', target });
    const seen: string[] = [];
    while (state.status === 'active' && state.phase !== 'open') {
      seen.push(state.phase);
      state = zoomReducer(state, advance);
    }
    expect(seen).toEqual(opening.map((s) => s.phase));
    expect(state).toEqual({ status: 'active', target, phase: 'open' });

    state = zoomReducer(state, { type: 'close' });
    const back: string[] = [];
    while (state.status === 'active') {
      back.push(state.phase);
      state = zoomReducer(state, advance);
    }
    expect(back).toEqual(closing.map((s) => s.phase));
    expect(state).toEqual(INITIAL_ZOOM_STATE);
  });

  it('ignores opening another target while one is active', () => {
    const s = run(INITIAL_ZOOM_STATE, { type: 'open', target: 'monitor' }, { type: 'open', target: 'calendar' });
    expect(s).toMatchObject({ target: 'monitor' });
  });

  it('ignores close while animating in', () => {
    const s = run(INITIAL_ZOOM_STATE, { type: 'open', target: 'notebook' }, { type: 'close' });
    expect(s).toEqual({ status: 'active', target: 'notebook', phase: 'prepare' });
  });

  it('ignores advance and close when idle, and advance when open', () => {
    expect(run(INITIAL_ZOOM_STATE, advance, { type: 'close' })).toBe(INITIAL_ZOOM_STATE);
    const open: ZoomState = { status: 'active', target: 'tablet', phase: 'open' };
    expect(zoomReducer(open, advance)).toBe(open);
  });
});

describe('phaseDuration', () => {
  it('returns the timeline duration for timed phases and undefined for rests', () => {
    expect(phaseDuration(INITIAL_ZOOM_STATE)).toBeUndefined();
    expect(phaseDuration({ status: 'active', target: 'monitor', phase: 'open' })).toBeUndefined();
    expect(phaseDuration({ status: 'active', target: 'monitor', phase: 'approach' })).toBe(TIMELINES.monitor.opening[0]?.ms);
  });
});
