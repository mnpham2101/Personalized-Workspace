import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { SceneCrop } from '@/components/common/SceneCrop';
import { MONITOR_SCREEN } from '@/scene/hotspots';
import { MONITOR_APPS } from './apps';
import type { MonitorApp, MonitorAppId } from './apps';
import { formatClock, formatLongDate, formatShortDate, greetingFor } from './greeting';
import styles from './MonitorContent.module.css';

export interface MonitorContentProps {
  /** Fixed time to display (tests, stories). When omitted, a live clock ticks every 30s. */
  readonly now?: Date;
}

const TICK_MS = 30_000;

/** Same cover fit the camera dolly ends on: the screen scaled by max(vw/w, vh/h), centred. */
const wallpaperStyle: CSSProperties = {
  width: `max(100vw, calc(100vh * ${MONITOR_SCREEN.width} / ${MONITOR_SCREEN.height}))`,
  aspectRatio: `${MONITOR_SCREEN.width} / ${MONITOR_SCREEN.height}`,
};

const cropStyle: CSSProperties = { position: 'absolute', inset: 0 };

type AccentStyle = CSSProperties & Record<'--accent', string>;

function useClock(fixed: Date | undefined): Date {
  const [live, setLive] = useState(() => new Date());
  const isFixed = fixed !== undefined;
  useEffect(() => {
    if (isFixed) return undefined;
    const id = window.setInterval(() => {
      setLive(new Date());
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [isFixed]);
  return fixed ?? live;
}

/** The monitor's "desktop": wallpaper, top bar with clock, greeting and an app dock. */
export function MonitorContent({ now }: MonitorContentProps) {
  const date = useClock(now);
  const [selectedId, setSelectedId] = useState<MonitorAppId | null>(null);
  const selected: MonitorApp | undefined = MONITOR_APPS.find((app) => app.id === selectedId);

  return (
    <div className={styles.root}>
      <div className={styles.wallpaper} style={wallpaperStyle}>
        <SceneCrop rect={MONITOR_SCREEN} style={cropStyle} />
      </div>
      <div className={styles.shade} aria-hidden="true" />

      <header className={styles.topBar}>
        <span className={styles.brand}>SyncLife</span>
        <time className={styles.clock} dateTime={date.toISOString()}>
          <span className={styles.clockDate}>{formatShortDate(date)}</span>
          <span className={styles.clockTime}>{formatClock(date)}</span>
        </time>
      </header>

      <div className={styles.centre}>
        <h1 className={styles.greeting}>{greetingFor(date)}</h1>
        <p className={styles.longDate}>{formatLongDate(date)}</p>
      </div>

      <footer className={styles.dockArea}>
        <p className={styles.status} role="status" aria-live="polite">
          {selected ? `${selected.label} will open here soon.` : ''}
        </p>
        <nav className={styles.dock} aria-label="Tools">
          <ul className={styles.dockList}>
            {MONITOR_APPS.map((app) => {
              const accentStyle: AccentStyle = { '--accent': app.accent };
              const isSelected = app.id === selectedId;
              return (
                <li key={app.id} className={styles.dockItem}>
                  <button
                    type="button"
                    className={styles.tile}
                    style={accentStyle}
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    title={app.label}
                    onClick={() => {
                      setSelectedId(app.id);
                    }}
                  >
                    <span className={styles.icon}>{app.icon}</span>
                    <span className={styles.label}>{app.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </footer>
    </div>
  );
}
