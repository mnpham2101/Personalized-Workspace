export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Rect extends Point, Size {}

/** 2D camera move applied to the scene element (transform-origin: 0 0). */
export interface CameraTransform {
  readonly translateX: number;
  readonly translateY: number;
  readonly scale: number;
}
