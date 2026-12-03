import type { CSSProperties, ReactNode } from 'react';
import sceneUrl from '@/assets/desk-scene.png';
import { SCENE_IMAGE_SIZE } from '@/scene/hotspots';
import type { Rect } from '@/scene/types';

export interface SceneCropProps {
  /** Region of the scene image, in image pixels. */
  readonly rect: Rect;
  readonly className?: string | undefined;
  readonly style?: CSSProperties | undefined;
  readonly children?: ReactNode;
}

/** Percent background-position that aligns `start` of a `size` window inside `total`. */
const percent = (start: number, size: number, total: number): string =>
  total === size ? '0%' : `${(start / (total - size)) * 100}%`;

/** Draws a region of the desk scene, stretched to fill its box. */
export function SceneCrop({ rect, className, style, children }: SceneCropProps) {
  const { width: iw, height: ih } = SCENE_IMAGE_SIZE;
  return (
    <div
      aria-hidden="true"
      className={className}
      data-testid="scene-crop"
      style={{
        backgroundImage: `url(${sceneUrl})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${(iw / rect.width) * 100}% ${(ih / rect.height) * 100}%`,
        backgroundPosition: `${percent(rect.x, rect.width, iw)} ${percent(rect.y, rect.height, ih)}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
