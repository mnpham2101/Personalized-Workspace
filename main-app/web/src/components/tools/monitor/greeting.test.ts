import { describe, expect, it } from 'vitest';
import { formatClock, formatLongDate, formatShortDate, greetingFor } from './greeting';

const at = (hour: number, minute = 0): Date => new Date(2026, 11, 3, hour, minute);

describe('greetingFor', () => {
  it.each([
    [0, 'Good evening'],
    [4, 'Good evening'],
    [5, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
    [23, 'Good evening'],
  ] as const)('hour %i -> %s', (hour, expected) => {
    expect(greetingFor(at(hour, 30))).toBe(expected);
  });
});

describe('formatters', () => {
  it('formats a 12-hour clock', () => {
    expect(formatClock(at(9, 5))).toMatch(/^9:05\sAM$/);
    expect(formatClock(at(21, 40))).toMatch(/^9:40\sPM$/);
  });

  it('formats the long and short dates', () => {
    expect(formatLongDate(at(9))).toBe('Thursday, December 3, 2026');
    expect(formatShortDate(at(9))).toBe('Thu, Dec 3');
  });
});
