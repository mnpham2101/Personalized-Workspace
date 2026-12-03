import { describe, expect, it } from 'vitest';
import {
  centredRect,
  computeCameraTransform,
  computeSceneLayout,
  flipTransform,
  toViewportRect,
} from './geometry';
import type { Rect } from './types';

const image = { width: 1536, height: 1024 };

/** Apply a camera transform to a viewport rect (scene element at layout offset, origin 0 0). */
function project(rect: Rect, layout: ReturnType<typeof computeSceneLayout>, cam: ReturnType<typeof computeCameraTransform>): Rect {
  const local = { x: rect.x * layout.scale, y: rect.y * layout.scale };
  return {
    x: layout.offsetX + cam.translateX + cam.scale * local.x,
    y: layout.offsetY + cam.translateY + cam.scale * local.y,
    width: rect.width * layout.scale * cam.scale,
    height: rect.height * layout.scale * cam.scale,
  };
}

describe('computeSceneLayout', () => {
  it('matches the image exactly when aspect ratios are equal', () => {
    const l = computeSceneLayout({ width: 768, height: 512 }, image);
    expect(l).toEqual({ scale: 0.5, width: 768, height: 512, offsetX: 0, offsetY: 0 });
  });

  it('covers a tall viewport, cropping left and right equally', () => {
    const l = computeSceneLayout({ width: 400, height: 1024 }, image);
    expect(l.scale).toBe(1);
    expect(l.offsetY).toBe(0);
    expect(l.offsetX).toBe((400 - 1536) / 2);
  });

  it('covers a wide viewport, cropping top and bottom equally', () => {
    const l = computeSceneLayout({ width: 3072, height: 1000 }, image);
    expect(l.scale).toBe(2);
    expect(l.offsetX).toBe(0);
    expect(l.offsetY).toBe((1000 - 2048) / 2);
  });
});

describe('toViewportRect', () => {
  it('scales and offsets', () => {
    const l = computeSceneLayout({ width: 400, height: 1024 }, image);
    expect(toViewportRect({ x: 600, y: 10, width: 100, height: 50 }, l)).toEqual({
      x: 600 + l.offsetX,
      y: 10,
      width: 100,
      height: 50,
    });
  });
});

describe('computeCameraTransform', () => {
  const viewport = { width: 1440, height: 900 };
  const layout = computeSceneLayout(viewport, image);
  const focus = { x: 628, y: 96, width: 594, height: 312 };

  it('cover: centres the focus and fills the viewport', () => {
    const cam = computeCameraTransform(focus, layout, viewport, 'cover');
    const r = project(focus, layout, cam);
    expect(r.x + r.width / 2).toBeCloseTo(720);
    expect(r.y + r.height / 2).toBeCloseTo(450);
    expect(r.width).toBeGreaterThanOrEqual(1440 - 1e-6);
    expect(r.height).toBeGreaterThanOrEqual(900 - 1e-6);
  });

  it('contain: centres the focus and fits inside the viewport', () => {
    const cam = computeCameraTransform(focus, layout, viewport, 'contain');
    const r = project(focus, layout, cam);
    expect(r.x + r.width / 2).toBeCloseTo(720);
    expect(r.width).toBeLessThanOrEqual(1440 + 1e-6);
    expect(r.height).toBeLessThanOrEqual(900 + 1e-6);
    expect(Math.max(r.width / 1440, r.height / 900)).toBeCloseTo(1);
  });
});

describe('clampCamera via computeCameraTransform', () => {
  it('never shows the edge of the image when the focus is near the bottom', () => {
    const viewport = { width: 1440, height: 900 };
    const layout = computeSceneLayout(viewport, image);
    const focus = { x: 6, y: 744, width: 796, height: 202 };
    const cam = computeCameraTransform(focus, layout, viewport, 'contain');
    const sceneOnScreen = project({ x: 0, y: 0, width: image.width, height: image.height }, layout, cam);
    expect(sceneOnScreen.x).toBeLessThanOrEqual(1e-6);
    expect(sceneOnScreen.y).toBeLessThanOrEqual(1e-6);
    expect(sceneOnScreen.x + sceneOnScreen.width).toBeGreaterThanOrEqual(1440 - 1e-6);
    expect(sceneOnScreen.y + sceneOnScreen.height).toBeGreaterThanOrEqual(900 - 1e-6);
  });
});

describe('centredRect', () => {
  it('fits by height in a wide viewport', () => {
    expect(centredRect({ width: 2000, height: 1000 }, 1, 0.5)).toEqual({ x: 750, y: 250, width: 500, height: 500 });
  });
  it('fits by width in a tall viewport', () => {
    expect(centredRect({ width: 500, height: 2000 }, 2, 1)).toEqual({ x: 0, y: 875, width: 500, height: 250 });
  });
});

describe('flipTransform', () => {
  it('maps the target rect back onto the source rect', () => {
    const from = { x: 10, y: 20, width: 100, height: 50 };
    const to = { x: 200, y: 100, width: 400, height: 100 };
    expect(flipTransform(from, to)).toEqual({ translateX: -190, translateY: -80, scale: 0.25, scaleY: 0.5 });
  });
});
