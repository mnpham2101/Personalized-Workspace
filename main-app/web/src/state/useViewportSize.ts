import { useSyncExternalStore } from 'react';
import type { Size } from '@/scene/types';

let cached: Size = { width: 0, height: 0 };

function read(): Size {
  const { innerWidth: width, innerHeight: height } = window;
  // Keep a stable reference while the size is unchanged (required by useSyncExternalStore).
  if (cached.width !== width || cached.height !== height) cached = { width, height };
  return cached;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
  };
}

export function useViewportSize(): Size {
  return useSyncExternalStore(subscribe, read, () => cached);
}
