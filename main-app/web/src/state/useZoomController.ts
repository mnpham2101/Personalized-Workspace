import { useCallback, useEffect, useReducer } from 'react';
import type { ZoomTargetId } from '@/scene/hotspots';
import type { ZoomState } from './zoomMachine';
import { INITIAL_ZOOM_STATE, phaseDuration, zoomReducer } from './zoomMachine';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/** Reduced motion: every timed phase becomes a short fade. */
const REDUCED_MOTION_MS = 120;

export interface ZoomController {
  readonly state: ZoomState;
  /** Duration of the current phase, matching the CSS transitions. */
  readonly phaseMs: number;
  readonly open: (target: ZoomTargetId) => void;
  readonly close: () => void;
}

export function useZoomController(): ZoomController {
  const [state, dispatch] = useReducer(zoomReducer, INITIAL_ZOOM_STATE);
  const reducedMotion = usePrefersReducedMotion();
  const timelineMs = phaseDuration(state);
  const phaseMs = timelineMs === undefined ? 0 : reducedMotion ? Math.min(timelineMs, REDUCED_MOTION_MS) : timelineMs;

  // Timed phases advance on their own.
  useEffect(() => {
    if (timelineMs === undefined) return undefined;
    const id = window.setTimeout(() => {
      dispatch({ type: 'advance' });
    }, phaseMs);
    return () => {
      window.clearTimeout(id);
    };
  }, [state, timelineMs, phaseMs]);

  const open = useCallback((target: ZoomTargetId) => {
    dispatch({ type: 'open', target });
  }, []);
  const close = useCallback(() => {
    dispatch({ type: 'close' });
  }, []);

  // MA-FE-03.5: Esc closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [close]);

  return { state, phaseMs, open, close };
}
