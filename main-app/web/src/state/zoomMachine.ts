import type { ZoomTargetId } from '@/scene/hotspots';

/**
 * Phases of a zoom, in order:
 *   opening:  prepare → approach → open (rest)
 *   closing:  leave → retreat → restore → idle
 * - prepare: object reacts on the desk (calendar lifts, notebook cover swings open)
 * - approach: camera dolly / calendar flies to the centre
 * - open:    tool view is shown (no timer)
 * - leave:   tool view fades out
 * - retreat: camera / calendar goes back
 * - restore: object settles back (notebook closes, calendar lands)
 */
export type ZoomPhase = 'prepare' | 'approach' | 'open' | 'leave' | 'retreat' | 'restore';
export type TimedPhase = Exclude<ZoomPhase, 'open'>;

export type ZoomState =
  | { readonly status: 'idle' }
  | { readonly status: 'active'; readonly target: ZoomTargetId; readonly phase: ZoomPhase };

export type ZoomEvent =
  | { readonly type: 'open'; readonly target: ZoomTargetId }
  | { readonly type: 'close' }
  | { readonly type: 'advance' };

export interface PhaseStep {
  readonly phase: TimedPhase;
  readonly ms: number;
}

export interface ZoomTimeline {
  readonly opening: readonly PhaseStep[];
  readonly closing: readonly PhaseStep[];
}

export const TIMELINES: Readonly<Record<ZoomTargetId, ZoomTimeline>> = {
  calendar: {
    opening: [
      { phase: 'prepare', ms: 320 },
      { phase: 'approach', ms: 850 },
    ],
    closing: [
      { phase: 'leave', ms: 260 },
      { phase: 'retreat', ms: 750 },
      { phase: 'restore', ms: 260 },
    ],
  },
  notebook: {
    opening: [
      { phase: 'prepare', ms: 1000 },
      { phase: 'approach', ms: 1200 },
    ],
    closing: [
      { phase: 'leave', ms: 300 },
      { phase: 'retreat', ms: 1000 },
      { phase: 'restore', ms: 850 },
    ],
  },
  tablet: {
    opening: [{ phase: 'approach', ms: 1200 }],
    closing: [
      { phase: 'leave', ms: 300 },
      { phase: 'retreat', ms: 1000 },
    ],
  },
  monitor: {
    opening: [{ phase: 'approach', ms: 1300 }],
    closing: [
      { phase: 'leave', ms: 300 },
      { phase: 'retreat', ms: 1050 },
    ],
  },
};

export const INITIAL_ZOOM_STATE: ZoomState = { status: 'idle' };

const OPENING_PHASES: ReadonlySet<ZoomPhase> = new Set(['prepare', 'approach']);

function nextStep(steps: readonly PhaseStep[], current: ZoomPhase): PhaseStep | undefined {
  const index = steps.findIndex((s) => s.phase === current);
  return index === -1 ? undefined : steps[index + 1];
}

/** Pure reducer. Events that do not apply to the current state are ignored (MA-FE-03.6). */
export function zoomReducer(state: ZoomState, event: ZoomEvent): ZoomState {
  switch (event.type) {
    case 'open': {
      if (state.status !== 'idle') return state;
      const first = TIMELINES[event.target].opening[0];
      return { status: 'active', target: event.target, phase: first?.phase ?? 'open' };
    }
    case 'close': {
      if (state.status !== 'active' || state.phase !== 'open') return state;
      const first = TIMELINES[state.target].closing[0];
      return first ? { ...state, phase: first.phase } : INITIAL_ZOOM_STATE;
    }
    case 'advance': {
      if (state.status !== 'active' || state.phase === 'open') return state;
      const timeline = TIMELINES[state.target];
      if (OPENING_PHASES.has(state.phase)) {
        const next = nextStep(timeline.opening, state.phase);
        return { ...state, phase: next?.phase ?? 'open' };
      }
      const next = nextStep(timeline.closing, state.phase);
      return next ? { ...state, phase: next.phase } : INITIAL_ZOOM_STATE;
    }
    default: {
      const unreachable: never = event;
      return unreachable;
    }
  }
}

/** Duration of the current phase in ms, or `undefined` when the state rests (idle / open). */
export function phaseDuration(state: ZoomState): number | undefined {
  if (state.status !== 'active' || state.phase === 'open') return undefined;
  const { opening, closing } = TIMELINES[state.target];
  return [...opening, ...closing].find((s) => s.phase === state.phase)?.ms;
}

/** Whether the phase belongs to the way in (`true`) or the way out (`false`). */
export const isOpeningPhase = (phase: ZoomPhase): boolean => OPENING_PHASES.has(phase) || phase === 'open';
