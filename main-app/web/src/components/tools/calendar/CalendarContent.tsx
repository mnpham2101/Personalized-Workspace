import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  WEEKDAY_LABELS,
  addDays,
  addMonths,
  buildMonthGrid,
  formatLongDate,
  formatMonthTitle,
  isSameDay,
  isSameMonth,
  startOfDay,
} from './calendarModel';
import styles from './CalendarContent.module.css';

export interface CalendarContentProps {
  /** Reference "today"; defaults to the current date. */
  readonly today?: Date;
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const RING_COUNT = 12;

function cx(...names: readonly (string | false | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}

/** Enlarged paper desk calendar: month grid, navigation, day selection and a handwritten note. */
export function CalendarContent({ today: todayProp }: CalendarContentProps) {
  const today = useMemo(() => startOfDay(todayProp ?? new Date()), [todayProp]);
  const titleId = useId();

  const [viewMonth, setViewMonth] = useState<Date>(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date | null>(null);
  const [focusDate, setFocusDate] = useState<Date>(today);
  const pendingFocus = useRef(false);
  const gridRef = useRef<HTMLTableElement>(null);

  const weeks = useMemo(() => buildMonthGrid(viewMonth.getFullYear(), viewMonth.getMonth()), [viewMonth]);

  // Roving tab stop must be inside the visible month.
  const tabStop = isSameMonth(focusDate, viewMonth) ? focusDate : viewMonth;

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
  }, [focusDate, viewMonth]);

  const goToMonth = (amount: number) => {
    const next = addMonths(viewMonth, amount);
    setViewMonth(next);
    setFocusDate(next);
  };

  const goToToday = () => {
    setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setFocusDate(today);
    setSelected(today);
  };

  const selectDay = (date: Date) => {
    setSelected(date);
    setFocusDate(date);
    if (!isSameMonth(date, viewMonth)) setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  };

  const moveFocus = (target: Date) => {
    pendingFocus.current = true;
    setFocusDate(target);
    if (!isSameMonth(target, viewMonth)) setViewMonth(new Date(target.getFullYear(), target.getMonth(), 1));
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const from = tabStop;
    let target: Date;
    switch (event.key) {
      case 'ArrowLeft':
        target = addDays(from, -1);
        break;
      case 'ArrowRight':
        target = addDays(from, 1);
        break;
      case 'ArrowUp':
        target = addDays(from, -7);
        break;
      case 'ArrowDown':
        target = addDays(from, 7);
        break;
      case 'Home':
        target = addDays(from, -from.getDay());
        break;
      case 'End':
        target = addDays(from, 6 - from.getDay());
        break;
      case 'PageUp':
        target = addMonths(from, -1);
        break;
      case 'PageDown':
        target = addMonths(from, 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(target);
  };

  const monthTitle = formatMonthTitle(viewMonth);

  return (
    <section className={styles.root} aria-labelledby={titleId}>
      <div className={styles.paper}>
        <div className={styles.binding} aria-hidden="true">
          {Array.from({ length: RING_COUNT }, (_, i) => (
            <span key={i} className={styles.ring} />
          ))}
        </div>

        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h2 id={titleId} className={styles.title} aria-live="polite">
              {monthTitle}
            </h2>
            <div className={styles.nav}>
              <button type="button" className={styles.navButton} aria-label="Previous month" onClick={() => { goToMonth(-1); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M10 3L5 8l5 5" />
                </svg>
              </button>
              <button type="button" className={styles.todayButton} onClick={goToToday}>
                Today
              </button>
              <button type="button" className={styles.navButton} aria-label="Next month" onClick={() => { goToMonth(1); }}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M6 3l5 5-5 5" />
                </svg>
              </button>
            </div>
          </div>
          <VillaSketch />
        </header>

        <table ref={gridRef} role="grid" className={styles.grid} aria-labelledby={titleId} onKeyDown={onGridKeyDown}>
          <thead>
            <tr>
              {WEEKDAY_LABELS.map((label, i) => (
                <th key={label} scope="col" abbr={WEEKDAY_NAMES[i]} className={cx(styles.weekday, (i === 0 || i === 6) && styles.weekendHead)}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]?.date.toISOString()}>
                {week.map((cell) => {
                  const isToday = isSameDay(cell.date, today);
                  const isSelected = selected !== null && isSameDay(cell.date, selected);
                  const isTabStop = isSameDay(cell.date, tabStop);
                  return (
                    <td
                      key={cell.date.toISOString()}
                      role="gridcell"
                      aria-selected={isSelected}
                      className={cx(styles.cell, cell.isWeekend && styles.weekend, !cell.inMonth && styles.outside)}
                    >
                      <button
                        type="button"
                        className={cx(styles.day, isToday && styles.today, isSelected && styles.selected)}
                        aria-label={formatLongDate(cell.date)}
                        aria-pressed={isSelected}
                        aria-current={isToday ? 'date' : undefined}
                        tabIndex={isTabStop ? 0 : -1}
                        onClick={() => { selectDay(cell.date); }}
                      >
                        <span className={styles.dayNumber}>{cell.day}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <aside className={styles.note} aria-live="polite" aria-label="Selected day">
          {selected ? (
            <>
              <p className={styles.noteDate}>{formatLongDate(selected)}</p>
              <p className={styles.noteBody}>No events yet</p>
            </>
          ) : (
            <p className={styles.noteBody}>Pick a day to jot a note…</p>
          )}
        </aside>
      </div>
    </section>
  );
}

/** Small sepia pen sketch of a Tuscan villa with cypresses (decorative). */
function VillaSketch() {
  return (
    <svg className={styles.sketch} viewBox="0 0 120 64" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 58c18-6 34-9 52-8s38 5 64 3" />
        <path d="M8 62c22-3 46-4 70-3" opacity="0.5" />
        <path d="M40 50V30h34v20M36 31l21-11 21 11" />
        <path d="M62 30V16h10v14M60 17l7-5 7 5" />
        <path d="M46 36h5v6h-5zM58 36h5v6h-5zM65 20h4v5h-4zM54 50v-6h6v6" />
        <path d="M24 52c-3-8-2-22 2-32 4 10 5 24 2 32M26 24v28" />
        <path d="M90 52c-3-7-2-18 2-26 3 8 4 19 1 26M92 30v22" />
        <path d="M100 52c-2-5-1-12 2-17 2 5 3 12 1 17" />
        <path d="M78 46h10M80 42h6" opacity="0.6" />
      </g>
    </svg>
  );
}
