import type { Rect, Size } from './types';

/** Natural size of src/assets/desk-scene.png. All rects below are in these pixels. */
export const SCENE_IMAGE_SIZE: Size = { width: 1536, height: 1024 };

export const ZOOM_TARGET_IDS = ['calendar', 'notebook', 'tablet', 'monitor'] as const;
export type ZoomTargetId = (typeof ZOOM_TARGET_IDS)[number];

export type ZoomStyle = 'flyout' | 'dolly' | 'open-then-dolly';

export interface ZoomTarget {
  readonly id: ZoomTargetId;
  readonly label: string;
  readonly description: string;
  readonly style: ZoomStyle;
  /** Clickable area over the object. */
  readonly hotspot: Rect;
  /** Area the camera frames (screen of a device; the opened spread for the notebook). */
  readonly focus: Rect;
}

/** The monitor's display area: also used as the monitor tool's wallpaper. */
export const MONITOR_SCREEN: Rect = { x: 629, y: 98, width: 592, height: 292 };
/** The tablet's display area. */
export const TABLET_SCREEN: Rect = { x: 92, y: 458, width: 340, height: 276 };
/** The closed notebook on the desk. */
export const NOTEBOOK_COVER: Rect = { x: 404, y: 744, width: 398, height: 202 };
/** The desk calendar. */
export const CALENDAR_CARD: Rect = { x: 1228, y: 294, width: 236, height: 198 };

/** The notebook once opened: the cover swings left around the spiral binding. */
const NOTEBOOK_SPREAD: Rect = {
  x: NOTEBOOK_COVER.x - NOTEBOOK_COVER.width,
  y: NOTEBOOK_COVER.y,
  width: NOTEBOOK_COVER.width * 2,
  height: NOTEBOOK_COVER.height,
};

export const ZOOM_TARGETS: Readonly<Record<ZoomTargetId, ZoomTarget>> = {
  calendar: {
    id: 'calendar',
    label: 'Calendar',
    description: 'Open the calendar',
    style: 'flyout',
    hotspot: CALENDAR_CARD,
    focus: CALENDAR_CARD,
  },
  notebook: {
    id: 'notebook',
    label: 'Notebook',
    description: 'Open the notebook',
    style: 'open-then-dolly',
    hotspot: NOTEBOOK_COVER,
    focus: NOTEBOOK_SPREAD,
  },
  tablet: {
    id: 'tablet',
    label: 'Tablet',
    description: 'Open the tablet',
    style: 'dolly',
    hotspot: { x: 36, y: 440, width: 408, height: 304 },
    focus: TABLET_SCREEN,
  },
  monitor: {
    id: 'monitor',
    label: 'Monitor',
    description: 'Open the monitor',
    style: 'dolly',
    hotspot: { x: 620, y: 88, width: 612, height: 330 },
    focus: MONITOR_SCREEN,
  },
};
