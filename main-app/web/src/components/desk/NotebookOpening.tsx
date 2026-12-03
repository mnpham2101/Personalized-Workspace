import type { CSSProperties } from 'react';
import { SceneCrop } from '@/components/common/SceneCrop';
import type { SceneLayout } from '@/scene/geometry';
import { toSceneRect } from '@/scene/geometry';
import { NOTEBOOK_COVER } from '@/scene/hotspots';
import type { ZoomPhase } from '@/state/zoomMachine';
import { useHasPainted } from '@/state/useHasPainted';
import styles from './NotebookOpening.module.css';

export interface NotebookOpeningProps {
  readonly layout: SceneLayout;
  readonly phase: ZoomPhase;
  readonly phaseMs: number;
}

/** The notebook on the desk swinging its cover open around the spiral (MA-FE-03.3). */
export function NotebookOpening({ layout, phase, phaseMs }: NotebookOpeningProps) {
  const painted = useHasPainted();
  const rect = toSceneRect(NOTEBOOK_COVER, layout);
  const open = painted && phase !== 'restore';

  const bookStyle: CSSProperties = {
    left: rect.x,
    top: rect.y,
    width: rect.width,
    height: rect.height,
    perspective: `${rect.width * 3}px`,
  };

  return (
    <div className={styles.book} style={bookStyle} data-testid="notebook-opening" data-open={open}>
      <div className={styles.page} />
      <div className={styles.cover} data-open={open} style={{ transitionDuration: `${phaseMs}ms` }}>
        <SceneCrop rect={NOTEBOOK_COVER} className={styles.front} />
        <div className={styles.back} />
      </div>
      <div className={styles.spine} data-visible={open} />
    </div>
  );
}
