import type { CameraTransform, Rect, Size } from './types';

/** Where the scene is drawn: the image scaled by `scale` and placed at (offsetX, offsetY). */
export interface SceneLayout {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly width: number;
  readonly height: number;
}

export const IDENTITY_CAMERA: CameraTransform = { translateX: 0, translateY: 0, scale: 1 };

/** Fit the image so it covers the viewport, centred (like `object-fit: cover`). */
export function computeSceneLayout(viewport: Size, image: Size): SceneLayout {
  const scale = Math.max(viewport.width / image.width, viewport.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    scale,
    width,
    height,
    offsetX: (viewport.width - width) / 2,
    offsetY: (viewport.height - height) / 2,
  };
}

/** Image-pixel rect → rect inside the scene element (before any camera move). */
export function toSceneRect(rect: Rect, layout: SceneLayout): Rect {
  return {
    x: rect.x * layout.scale,
    y: rect.y * layout.scale,
    width: rect.width * layout.scale,
    height: rect.height * layout.scale,
  };
}

/** Image-pixel rect → viewport rect (before any camera move). */
export function toViewportRect(rect: Rect, layout: SceneLayout): Rect {
  const r = toSceneRect(rect, layout);
  return { ...r, x: r.x + layout.offsetX, y: r.y + layout.offsetY };
}

export type FitMode = 'cover' | 'contain';

/**
 * Camera move that brings `focus` (image px) to the centre of the viewport and scales it to fill it.
 * The result is applied as `translate(tx, ty) scale(s)` with transform-origin 0 0 on the scene element.
 */
export function computeCameraTransform(
  focus: Rect,
  layout: SceneLayout,
  viewport: Size,
  fit: FitMode = 'cover',
): CameraTransform {
  const local = toSceneRect(focus, layout);
  const sx = viewport.width / local.width;
  const sy = viewport.height / local.height;
  const scale = fit === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);
  const centreX = local.x + local.width / 2;
  const centreY = local.y + local.height / 2;
  return clampCamera(
    {
      scale,
      translateX: viewport.width / 2 - layout.offsetX - scale * centreX,
      translateY: viewport.height / 2 - layout.offsetY - scale * centreY,
    },
    layout,
    viewport,
  );
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/**
 * Keep the scene covering the viewport after a camera move, so the edge of the
 * image never shows. A focus near the edge is then framed off-centre.
 */
export function clampCamera(camera: CameraTransform, layout: SceneLayout, viewport: Size): CameraTransform {
  const scale = Math.max(camera.scale, 1);
  // Scene left edge on screen: offsetX + tx ≤ 0; right edge: offsetX + tx + scale·width ≥ viewport width.
  const minX = viewport.width - layout.offsetX - scale * layout.width;
  const maxX = -layout.offsetX;
  const minY = viewport.height - layout.offsetY - scale * layout.height;
  const maxY = -layout.offsetY;
  return {
    scale,
    translateX: clamp(camera.translateX, minX, maxX),
    translateY: clamp(camera.translateY, minY, maxY),
  };
}

export function cameraToCss({ translateX, translateY, scale }: CameraTransform): string {
  return `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
}

/** The largest rect with the given aspect ratio that fits in `fraction` of the viewport, centred. */
export function centredRect(viewport: Size, aspect: number, fraction = 0.88): Rect {
  const maxW = viewport.width * fraction;
  const maxH = viewport.height * fraction;
  const width = Math.min(maxW, maxH * aspect);
  const height = width / aspect;
  return { x: (viewport.width - width) / 2, y: (viewport.height - height) / 2, width, height };
}

/**
 * FLIP transform for an element laid out at `to` so it appears at `from`
 * (transform-origin 0 0). Transitioning it to `none` flies the element from `from` to `to`.
 */
export function flipTransform(from: Rect, to: Rect): CameraTransform & { readonly scaleY: number } {
  return {
    translateX: from.x - to.x,
    translateY: from.y - to.y,
    scale: from.width / to.width,
    scaleY: from.height / to.height,
  };
}
