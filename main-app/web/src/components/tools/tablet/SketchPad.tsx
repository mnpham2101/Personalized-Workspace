import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import styles from './TabletContent.module.css';

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Strokes are stored in normalised (0..1) coordinates so they survive resizes. */
type Stroke = Point[];

const INK = '#3b2a20';
const LINE_WIDTH = 2.4;

function get2d(canvas: HTMLCanvasElement | null): CanvasRenderingContext2D | null {
  if (!canvas) return null;
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

/** Freehand ink layer drawn with pointer events. Safe when no 2D context exists (jsdom). */
export function SketchPad() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeRef = useRef<{ readonly pointerId: number; readonly stroke: Stroke } | null>(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = get2d(canvas);
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = LINE_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokesRef.current) {
      const [first, ...rest] = stroke;
      if (!first) continue;
      ctx.beginPath();
      ctx.moveTo(first.x * w, first.y * h);
      if (rest.length === 0) ctx.lineTo(first.x * w + 0.01, first.y * h);
      for (const p of rest) ctx.lineTo(p.x * w, p.y * h);
      ctx.stroke();
    }
  }, []);

  const fitToBox = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    redraw();
  }, [redraw]);

  useEffect(() => {
    fitToBox();
    const canvas = canvasRef.current;
    if (canvas && typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => {
        fitToBox();
      });
      observer.observe(canvas);
      return () => {
        observer.disconnect();
      };
    }
    window.addEventListener('resize', fitToBox);
    return () => {
      window.removeEventListener('resize', fitToBox);
    };
  }, [fitToBox]);

  const toPoint = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    const w = rect.width || 1;
    const h = rect.height || 1;
    return { x: (event.clientX - rect.left) / w, y: (event.clientY - rect.top) / h };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    const target = event.currentTarget;
    if (typeof target.setPointerCapture === 'function') {
      try {
        target.setPointerCapture(event.pointerId);
      } catch {
        // Pointer may already be gone; drawing still works without capture.
      }
    }
    const stroke: Stroke = [toPoint(event)];
    strokesRef.current.push(stroke);
    activeRef.current = { pointerId: event.pointerId, stroke };
    redraw();
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const active = activeRef.current;
    if (active?.pointerId !== event.pointerId) return;
    active.stroke.push(toPoint(event));
    redraw();
  };

  const endStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activeRef.current?.pointerId !== event.pointerId) return;
    activeRef.current = null;
  };

  const clear = () => {
    strokesRef.current = [];
    activeRef.current = null;
    redraw();
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-label="Drawing area: drag to sketch"
        role="img"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
      />
      <button type="button" className={styles.clearButton} aria-label="Clear drawing" onClick={clear}>
        Clear
      </button>
    </>
  );
}
