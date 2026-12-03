import type { CSSProperties } from 'react';
import sceneUrl from '@/assets/desk-scene.png';
import { Hotspot } from '@/components/common/Hotspot';
import type { SceneLayout } from '@/scene/geometry';
import { IDENTITY_CAMERA, cameraToCss, computeCameraTransform, toSceneRect } from '@/scene/geometry';
import type { ZoomTarget, ZoomTargetId } from '@/scene/hotspots';
import { ZOOM_TARGETS, ZOOM_TARGET_IDS } from '@/scene/hotspots';
import type { CameraTransform, Size } from '@/scene/types';
import type { ZoomPhase, ZoomState } from '@/state/zoomMachine';
import { NotebookOpening } from './NotebookOpening';
import styles from './DeskScene.module.css';

export interface DeskSceneProps {
  readonly layout: SceneLayout;
  readonly viewport: Size;
  readonly state: ZoomState;
  readonly phaseMs: number;
  readonly onSelect: (id: ZoomTargetId) => void;
}

/** Phases during which the camera is at the target. */
const CAMERA_AT_TARGET: ReadonlySet<ZoomPhase> = new Set(['approach', 'open', 'leave']);

const LAMP = { x: 168, y: 250, width: 120, height: 190 } as const;

function cameraFor(state: ZoomState, layout: SceneLayout, viewport: Size): CameraTransform {
  if (state.status !== 'active' || !CAMERA_AT_TARGET.has(state.phase)) return IDENTITY_CAMERA;
  const target: ZoomTarget = ZOOM_TARGETS[state.target];
  switch (target.style) {
    case 'flyout':
      return IDENTITY_CAMERA;
    case 'dolly':
      return computeCameraTransform(target.focus, layout, viewport, 'cover');
    case 'open-then-dolly':
      return computeCameraTransform(target.focus, layout, viewport, 'contain');
    default: {
      const unreachable: never = target.style;
      return unreachable;
    }
  }
}

/** The desk illustration, its hotspots, and the camera that dollies towards objects (MA-FE-01, MA-FE-03). */
export function DeskScene({ layout, viewport, state, phaseMs, onSelect }: DeskSceneProps) {
  const camera = cameraFor(state, layout, viewport);
  const busy = state.status !== 'idle';
  const lamp = toSceneRect(
    { x: LAMP.x - LAMP.width, y: LAMP.y - LAMP.height / 2, width: LAMP.width * 3, height: LAMP.height * 2 },
    layout,
  );

  const sceneStyle: CSSProperties = {
    left: layout.offsetX,
    top: layout.offsetY,
    width: layout.width,
    height: layout.height,
    transform: cameraToCss(camera),
    transitionDuration: `${phaseMs}ms`,
  };

  return (
    <div className={styles.viewport} data-testid="desk-viewport">
      <div className={styles.scene} style={sceneStyle} data-testid="desk-scene" data-camera={camera.scale.toFixed(3)}>
        <img
          className={styles.image}
          src={sceneUrl}
          alt="A warm wooden desk at sunset with a monitor, a desk calendar, a tablet, a notebook, books and a lamp"
          draggable={false}
        />
        <div
          className={styles.lampGlow}
          aria-hidden="true"
          style={{ left: lamp.x, top: lamp.y, width: lamp.width, height: lamp.height }}
        />
        {state.status === 'active' && state.target === 'notebook' ? (
          <NotebookOpening layout={layout} phase={state.phase} phaseMs={phaseMs} />
        ) : null}
        {ZOOM_TARGET_IDS.map((id) => {
          const target = ZOOM_TARGETS[id];
          return (
            <Hotspot
              key={id}
              rect={toSceneRect(target.hotspot, layout)}
              label={target.label}
              description={target.description}
              disabled={busy}
              onSelect={() => {
                onSelect(id);
              }}
            />
          );
        })}
      </div>
      <p className={styles.hint} data-hidden={busy}>
        Click the calendar, notebook, tablet or monitor
      </p>
    </div>
  );
}
