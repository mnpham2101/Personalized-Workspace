export type Greeting = 'Good morning' | 'Good afternoon' | 'Good evening';

/** Greeting for the local hour: 05–11 morning, 12–17 afternoon, otherwise evening. */
export function greetingFor(date: Date): Greeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const clockFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const shortDateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const longDateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

/** e.g. "9:05 AM". */
export const formatClock = (date: Date): string => clockFormat.format(date);

/** e.g. "Thu, Dec 3". */
export const formatShortDate = (date: Date): string => shortDateFormat.format(date);

/** e.g. "Thursday, December 3, 2026". */
export const formatLongDate = (date: Date): string => longDateFormat.format(date);
