import { describe, expect, it } from 'vitest';
import {
  WEEKDAY_LABELS,
  addDays,
  addMonths,
  buildMonthGrid,
  daysInMonth,
  formatLongDate,
  formatMonthTitle,
  isSameDay,
  isSameMonth,
  startOfDay,
} from './calendarModel';

const ymd = (d: Date): string => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

describe('WEEKDAY_LABELS', () => {
  it('starts on Sunday and has seven entries', () => {
    expect(WEEKDAY_LABELS).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  });
});

describe('buildMonthGrid', () => {
  it('Dec 2026 starts Tuesday, so the first row begins Sun Nov 29', () => {
    const grid = buildMonthGrid(2026, 11);
    const firstRow = grid[0] ?? [];
    expect(firstRow.map((c) => ymd(c.date))).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-1',
      '2026-12-2',
      '2026-12-3',
      '2026-12-4',
      '2026-12-5',
    ]);
    expect(firstRow.map((c) => c.inMonth)).toEqual([false, false, true, true, true, true, true]);
  });

  it('Dec 2026 needs 5 weeks and ends with trailing January days', () => {
    const grid = buildMonthGrid(2026, 11);
    expect(grid).toHaveLength(5);
    const last = grid[4] ?? [];
    expect(last.map((c) => c.day)).toEqual([27, 28, 29, 30, 31, 1, 2]);
    expect(last.map((c) => c.inMonth)).toEqual([true, true, true, true, true, false, false]);
    expect(ymd(last[6]?.date ?? new Date(0))).toBe('2027-1-2');
  });

  it('Feb 2026 (starts Sunday, 28 days) is exactly 4 weeks with no padding', () => {
    const grid = buildMonthGrid(2026, 1);
    expect(grid).toHaveLength(4);
    expect(grid.flat().every((c) => c.inMonth)).toBe(true);
    expect(grid[0]?.[0]?.day).toBe(1);
    expect(grid[3]?.[6]?.day).toBe(28);
  });

  it('uses 6 weeks when needed (Aug 2026 starts Saturday, 31 days)', () => {
    const grid = buildMonthGrid(2026, 7);
    expect(grid).toHaveLength(6);
    expect(grid[0]?.[6]?.day).toBe(1);
    expect(grid[0]?.[6]?.inMonth).toBe(true);
  });

  it('every week has 7 consecutive days and contains every day of the month once', () => {
    for (let m = 0; m < 12; m += 1) {
      const grid = buildMonthGrid(2027, m);
      const cells = grid.flat();
      expect(grid.every((w) => w.length === 7)).toBe(true);
      expect(cells.filter((c) => c.inMonth)).toHaveLength(daysInMonth(2027, m));
      cells.forEach((c, i) => {
        const prev = cells[i - 1];
        if (prev) expect(isSameDay(addDays(prev.date, 1), c.date)).toBe(true);
      });
    }
  });

  it('flags Saturdays and Sundays as weekends', () => {
    const week = buildMonthGrid(2026, 11)[1] ?? [];
    expect(week.map((c) => c.isWeekend)).toEqual([true, false, false, false, false, false, true]);
    expect(week.every((c) => c.isWeekend === (c.date.getDay() === 0 || c.date.getDay() === 6))).toBe(true);
  });

  it('handles leap-year February (2028 has 29 days)', () => {
    const cells = buildMonthGrid(2028, 1).flat().filter((c) => c.inMonth);
    expect(cells).toHaveLength(29);
  });

  it('normalises out-of-range month indexes', () => {
    const grid = buildMonthGrid(2026, 12);
    expect(grid.flat().find((c) => c.inMonth)?.date.getFullYear()).toBe(2027);
  });
});

describe('addMonths', () => {
  it('moves forward and back within a year', () => {
    expect(ymd(addMonths(new Date(2026, 4, 10), 1))).toBe('2026-6-10');
    expect(ymd(addMonths(new Date(2026, 4, 10), -1))).toBe('2026-4-10');
  });

  it('rolls over the year in both directions', () => {
    expect(ymd(addMonths(new Date(2026, 11, 3), 1))).toBe('2027-1-3');
    expect(ymd(addMonths(new Date(2026, 0, 15), -1))).toBe('2025-12-15');
    expect(ymd(addMonths(new Date(2026, 11, 3), 13))).toBe('2028-1-3');
  });

  it('clamps the day to the end of shorter months', () => {
    expect(ymd(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-2-28');
    expect(ymd(addMonths(new Date(2028, 0, 31), 1))).toBe('2028-2-29');
    expect(ymd(addMonths(new Date(2026, 2, 31), -1))).toBe('2026-2-28');
  });

  it('does not mutate its input', () => {
    const d = new Date(2026, 11, 3);
    addMonths(d, 5);
    expect(ymd(d)).toBe('2026-12-3');
  });
});

describe('date helpers', () => {
  it('isSameDay ignores time of day', () => {
    expect(isSameDay(new Date(2026, 11, 3, 0, 0), new Date(2026, 11, 3, 23, 59))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 3), new Date(2026, 11, 4))).toBe(false);
    expect(isSameDay(new Date(2026, 11, 3), new Date(2025, 11, 3))).toBe(false);
  });

  it('isSameMonth compares year and month', () => {
    expect(isSameMonth(new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(true);
    expect(isSameMonth(new Date(2026, 11, 1), new Date(2025, 11, 1))).toBe(false);
  });

  it('startOfDay drops the time', () => {
    const d = startOfDay(new Date(2026, 11, 3, 15, 30));
    expect(d.getHours()).toBe(0);
    expect(ymd(d)).toBe('2026-12-3');
  });

  it('daysInMonth', () => {
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 11)).toBe(31);
  });

  it('formatMonthTitle uses short month and year', () => {
    expect(formatMonthTitle(new Date(2026, 11, 3))).toBe('Dec 2026');
    expect(formatMonthTitle(new Date(2027, 0, 1))).toBe('Jan 2027');
  });

  it('formatLongDate gives an accessible label', () => {
    expect(formatLongDate(new Date(2026, 11, 3))).toBe('Thursday, December 3, 2026');
  });
});
