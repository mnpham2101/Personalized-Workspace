import { useEffect, useId, useReducer, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { AppsPane } from './AppsPane';
import { SketchPad } from './SketchPad';
import styles from './TabletContent.module.css';
import { countDone, DEFAULT_TODAY_ITEMS, todayReducer } from './todayModel';
import type { TodayItem } from './todayModel';
import { TuscanSketch } from './TuscanSketch';

export interface TabletContentProps {
  readonly initialItems?: readonly TodayItem[];
}

type PaneId = 'apps' | 'notes' | 'calendar' | 'tasks' | 'sketch' | 'settings';

interface RailEntry {
  readonly id: PaneId;
  readonly label: string;
  readonly icon: ReactNode;
}

const ICON_PROPS = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

const RAIL: readonly RailEntry[] = [
  {
    id: 'apps',
    label: 'Study Plans',
    icon: (
      <svg {...ICON_PROPS}>
        {/* Open study book with a bookmark ribbon and a ticked line. */}
        <path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" />
        <path d="M12 6.5v13" />
        <path d="M16 5.2V10l1.5-1.2L19 10V5.1" />
        <path d="M5.5 10.5l1.2 1.2 2.3-2.4M5.5 14.5h4" />
      </svg>
    ),
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M6 3h9l3 3v15H6z" />
        <path d="M9 10h6M9 14h6M9 18h4" />
      </svg>
    ),
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: (
      <svg {...ICON_PROPS}>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M4 10h16M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M4 6l2 2 3-3M4 13l2 2 3-3M4 20l2 2 3-3" />
        <path d="M12 7h8M12 14h8M12 21h8" />
      </svg>
    ),
  },
  {
    id: 'sketch',
    label: 'Sketch',
    icon: (
      <svg {...ICON_PROPS}>
        <path d="M4 20l1-4L16 5l3 3L8 19z" />
        <path d="M14 7l3 3" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
      </svg>
    ),
  },
];

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function useClock(): string {
  const [now, setNow] = useState(() => formatTime(new Date()));
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(formatTime(new Date()));
    }, 30_000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  return now;
}

function BatteryIcon() {
  return (
    <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true" focusable="false">
      <rect x="1" y="1.5" width="21" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <rect x="3" y="3.5" width="13" height="7" rx="1.2" fill="currentColor" />
      <path d="M24 5v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function TodayChecklist({ initialItems }: { readonly initialItems: readonly TodayItem[] }) {
  const [items, dispatch] = useReducer(todayReducer, initialItems);
  const [draft, setDraft] = useState('');
  const inputId = useId();
  const done = countDone(items);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch({ type: 'add', text: draft });
    setDraft('');
  };

  return (
    <section className={styles.today} aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className={styles.todayTitle}>
        Today
        <svg className={styles.underline} viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path d="M2 8c18-4 38-5 58-3s40 1 58-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </h2>

      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <label className={styles.itemLabel}>
              <input
                type="checkbox"
                className={styles.visuallyHidden}
                checked={item.done}
                onChange={() => {
                  dispatch({ type: 'toggle', id: item.id });
                }}
              />
              <svg className={styles.box} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
                <path d="M4 5.5c6-1 13-1.2 19.5-.5.8 6 .9 12.6.3 18.7-6.4.6-13 .5-19.4-.2C3.6 17 3.8 11 4 5.5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path className={styles.check} d="M7.5 14.5c2 1.6 3.4 3.4 4.6 5.6 2.8-6 6.6-10.6 11.4-14.6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={item.done ? `${styles.itemText} ${styles.itemDone}` : styles.itemText}>{item.text}</span>
            </label>
            <button
              type="button"
              className={styles.removeButton}
              aria-label={`Remove ${item.text}`}
              onClick={() => {
                dispatch({ type: 'remove', id: item.id });
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>

      <p className={styles.progress} aria-live="polite">
        {done} of {items.length} done
      </p>

      <form className={styles.addForm} onSubmit={onSubmit}>
        <label htmlFor={inputId} className={styles.visuallyHidden}>
          New task
        </label>
        <input
          id={inputId}
          className={styles.addInput}
          type="text"
          value={draft}
          placeholder="Add a task…"
          autoComplete="off"
          maxLength={80}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
        />
        <button type="submit" className={styles.addButton}>
          Add a task
        </button>
      </form>
    </section>
  );
}

function NotesView({ initialItems }: { readonly initialItems: readonly TodayItem[] }) {
  return (
    <div className={styles.notes}>
      <TodayChecklist initialItems={initialItems} />
      <section className={styles.sketch} aria-label="Sketch">
        <TuscanSketch />
        <SketchPad />
      </section>
    </div>
  );
}

/** Full-screen, interactive version of the note-taking app shown on the desk tablet. */
export function TabletContent({ initialItems = DEFAULT_TODAY_ITEMS }: TabletContentProps) {
  const [pane, setPane] = useState<PaneId>('notes');
  const time = useClock();
  const active = RAIL.find((entry) => entry.id === pane);

  return (
    <div className={styles.root}>
      <header className={styles.statusBar}>
        <span className={styles.time}>{time}</span>
        <span className={styles.status}>
          <span className={styles.visuallyHidden}>Battery 70%</span>
          <BatteryIcon />
        </span>
      </header>

      <div className={styles.body}>
        <nav className={styles.rail} aria-label="Study Plans">
          {RAIL.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={entry.id === pane ? `${styles.railButton} ${styles.railActive}` : styles.railButton}
              aria-label={entry.label}
              aria-pressed={entry.id === pane}
              title={entry.label}
              onClick={() => {
                setPane(entry.id);
              }}
            >
              {entry.icon}
            </button>
          ))}
        </nav>

        <div className={styles.page}>
          {/* Notes stays mounted so the checklist and ink survive switching panes. */}
          <div className={styles.paneFill} hidden={pane !== 'notes'}>
            <NotesView initialItems={initialItems} />
          </div>
          {pane === 'apps' && (
            <div className={styles.paneFill}>
              <AppsPane />
            </div>
          )}
          {pane !== 'notes' && pane !== 'apps' && (
            <section className={styles.placeholder}>
              <h2 className={styles.placeholderTitle}>{active?.label}</h2>
              <p className={styles.placeholderText}>Coming soon</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
