import type { CSSProperties } from 'react';
import { SceneCrop } from '@/components/common/SceneCrop';
import type { SceneLayout } from '@/scene/geometry';
import { flipTransform, toViewportRect } from '@/scene/geometry';
import { CALENDAR_CARD } from '@/scene/hotspots';
import type { Rect } from '@/scene/types';
import type { ZoomPhase } from '@/state/zoomMachine';
import { useHasPainted } from '@/state/useHasPainted';
import styles from './CalendarFlyout.module.css';

export interface CalendarFlyoutProps {
  readonly layout: SceneLayout;
  /** Where the calendar lands, in viewport px. */
  readonly target: Rect;
  readonly phase: ZoomPhase;
  readonly phaseMs: number;
}

type Pose = 'desk' | 'lifted' | 'centre';

function poseFor(phase: ZoomPhase, painted: boolean): Pose {
  if (!painted) return 'desk';
  switch (phase) {
    case 'prepare':
    case 'retreat':
      return 'lifted';
    case 'approach':
    case 'open':
    case 'leave':
      return 'centre';
    case 'restore':
      return 'desk';
    default: {
      const unreachable: never = phase;
      return unreachable;
    }
  }
}

/** Slightly larger and higher than the calendar on the desk: picked up. */
function lift(rect: Rect): Rect {
  const grow = 0.08;
  return {
    x: rect.x - (rect.width * grow) / 2,
    y: rect.y - (rect.height * grow) / 2 - rect.height * 0.06,
    width: rect.width * (1 + grow),
    height: rect.height * (1 + grow),
  };
}

function transformFor(pose: Pose, source: Rect, target: Rect): string {
  if (pose === 'centre') return 'translate3d(0, 0, 0) scale(1, 1) rotate(0deg)';
  const from = pose === 'lifted' ? lift(source) : source;
  const f = flipTransform(from, target);
  const tilt = pose === 'lifted' ? -3 : 0;
  return `translate3d(${f.translateX}px, ${f.translateY}px, 0) scale(${f.scale}, ${f.scaleY}) rotate(${tilt}deg)`;
}

/** The desk calendar lifting off and flying to the centre of the screen (MA-FE-03.1). */
export function CalendarFlyout({ layout, target, phase, phaseMs }: CalendarFlyoutProps) {
  const painted = useHasPainted();
  const pose = poseFor(phase, painted);
  const source = toViewportRect(CALENDAR_CARD, layout);

  const cardStyle: CSSProperties = {
    left: target.x,
    top: target.y,
    width: target.width,
    height: target.height,
    transform: transformFor(pose, source, target),
    transitionDuration: `${phaseMs}ms`,
  };

  return (
    <>
      <div
        className={styles.backdrop}
        data-visible={pose !== 'desk'}
        style={{ transitionDuration: `${phaseMs}ms` }}
        aria-hidden="true"
      />
      <div className={styles.card} style={cardStyle} data-lifted={pose !== 'desk'} data-pose={pose} data-testid="calendar-flyout">
        <SceneCrop rect={CALENDAR_CARD} className={styles.crop} />
      </div>
    </>
  );
}
