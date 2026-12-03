/** Pure calendar helpers (no React). Weeks start on Sunday. */

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export type WeekdayLabel = (typeof WEEKDAY_LABELS)[number];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export interface CalendarDay {
  readonly date: Date;
  readonly day: number;
  readonly inMonth: boolean;
  readonly isWeekend: boolean;
}

/** Local midnight of the given date. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/**
 * Adds whole months. The day of month is clamped to the target month's length
 * (Jan 31 + 1 month → Feb 28/29) so it never overflows into the following month.
 */
export function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = daysInMonth(target.getFullYear(), target.getMonth());
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/** "Dec 2026" */
export function formatMonthTitle(date: Date): string {
  return `${SHORT_MONTHS[date.getMonth()] ?? ''} ${date.getFullYear()}`;
}

/** "Thursday, December 3, 2026" */
export function formatLongDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Builds the weeks shown for a month: Sunday-first rows, padded with days of the
 * adjacent months (inMonth: false), and only as many rows as needed (4–6).
 */
export function buildMonthGrid(year: number, monthIndex: number): readonly (readonly CalendarDay[])[] {
  const first = new Date(year, monthIndex, 1);
  const leading = first.getDay();
  const total = leading + daysInMonth(first.getFullYear(), first.getMonth());
  const weekCount = Math.ceil(total / 7);
  const start = addDays(first, -leading);

  const weeks: CalendarDay[][] = [];
  for (let w = 0; w < weekCount; w += 1) {
    const week: CalendarDay[] = [];
    for (let d = 0; d < 7; d += 1) {
      const date = addDays(start, w * 7 + d);
      week.push({
        date,
        day: date.getDate(),
        inMonth: date.getMonth() === first.getMonth(),
        isWeekend: d === 0 || d === 6,
      });
    }
    weeks.push(week);
  }
  return weeks;
}
