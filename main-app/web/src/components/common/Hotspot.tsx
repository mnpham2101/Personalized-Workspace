import type { Rect } from '@/scene/types';
import styles from './Hotspot.module.css';

export interface HotspotProps {
  /** Position inside the scene element, in scene px. */
  readonly rect: Rect;
  readonly label: string;
  readonly description: string;
  readonly labelPlacement?: 'above' | 'below';
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}

/** Accessible, invisible button laid over a desk object (MA-FE-01.3, MA-FE-05.1). */
export function Hotspot({ rect, label, description, labelPlacement = 'above', disabled = false, onSelect }: HotspotProps) {
  return (
    <button
      type="button"
      className={styles.hotspot}
      aria-label={description}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
      onClick={() => {
        if (!disabled) onSelect();
      }}
    >
      <span className={styles.label} data-placement={labelPlacement} aria-hidden="true">
        {label}
      </span>
    </button>
  );
}
