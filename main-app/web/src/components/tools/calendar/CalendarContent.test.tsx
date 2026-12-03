import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CalendarContent } from './CalendarContent';

const TODAY = new Date(2026, 11, 3);

function renderCalendar() {
  const user = userEvent.setup();
  render(<CalendarContent today={TODAY} />);
  return { user };
}

const title = () => screen.getByRole('heading', { level: 2 });

describe('CalendarContent', () => {
  it('renders the month of "today" with weekday headers and a labelled grid', () => {
    renderCalendar();
    expect(title()).toHaveTextContent('Dec 2026');
    const grid = screen.getByRole('grid', { name: 'Dec 2026' });
    const headers = within(grid).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    // 5 weeks × 7 days
    expect(within(grid).getAllByRole('gridcell')).toHaveLength(35);
    expect(screen.getByRole('button', { name: 'Sunday, November 29, 2026' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thursday, December 31, 2026' })).toBeInTheDocument();
  });

  it('marks today with aria-current="date" and nothing else', () => {
    renderCalendar();
    const today = screen.getByRole('button', { name: 'Thursday, December 3, 2026' });
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(today).toHaveTextContent('3');
    expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
    expect(today).toHaveAttribute('tabindex', '0');
  });

  it('navigates to the next month across the year boundary and back', async () => {
    const { user } = renderCalendar();
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(title()).toHaveTextContent('Jan 2027');
    expect(screen.getByRole('button', { name: 'Friday, January 1, 2027' })).toBeInTheDocument();
    expect(document.querySelector('[aria-current="date"]')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(title()).toHaveTextContent('Dec 2026');
  });

  it('navigates to previous months', async () => {
    const { user } = renderCalendar();
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(title()).toHaveTextContent('Nov 2026');
    // November 2026 starts on Sunday → 5 weeks
    expect(screen.getAllByRole('gridcell')).toHaveLength(35);
  });

  it('Today button returns to the current month and selects today', async () => {
    const { user } = renderCalendar();
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(title()).toHaveTextContent('Feb 2027');

    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(title()).toHaveTextContent('Dec 2026');
    expect(screen.getByRole('button', { name: 'Thursday, December 3, 2026' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('selecting a day marks it selected and shows it in the note', async () => {
    const { user } = renderCalendar();
    const note = screen.getByRole('complementary', { name: 'Selected day' });
    expect(note).not.toHaveTextContent('No events yet');

    const day = screen.getByRole('button', { name: 'Thursday, December 17, 2026' });
    expect(day).toHaveAttribute('aria-pressed', 'false');
    await user.click(day);

    expect(day).toHaveAttribute('aria-pressed', 'true');
    expect(day.closest('td')).toHaveAttribute('aria-selected', 'true');
    expect(note).toHaveTextContent('Thursday, December 17, 2026');
    expect(note).toHaveTextContent('No events yet');

    await user.click(screen.getByRole('button', { name: 'Friday, December 18, 2026' }));
    expect(day).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
  });

  it('selecting an out-of-month day switches to that month', async () => {
    const { user } = renderCalendar();
    await user.click(screen.getByRole('button', { name: 'Saturday, January 2, 2027' }));
    expect(title()).toHaveTextContent('Jan 2027');
    expect(screen.getByRole('button', { name: 'Saturday, January 2, 2027' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('supports arrow-key navigation between days, crossing months', async () => {
    const { user } = renderCalendar();
    const today = screen.getByRole('button', { name: 'Thursday, December 3, 2026' });
    today.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Friday, December 4, 2026' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Friday, November 27, 2026' })).toHaveFocus();
    expect(title()).toHaveTextContent('Nov 2026');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Friday, November 27, 2026' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('defaults today to the current date', () => {
    render(<CalendarContent />);
    expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
  });
});
