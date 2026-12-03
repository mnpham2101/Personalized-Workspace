import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TabletContent } from './TabletContent';

beforeEach(() => {
  // jsdom has no canvas backend; mimic its null context without the console noise.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

describe('TabletContent', () => {
  it('renders the five default items with only Drawing checked', () => {
    render(<TabletContent />);
    for (const name of ['Plan', 'Coding', 'Japanese', 'Reading']) {
      expect(screen.getByRole('checkbox', { name })).not.toBeChecked();
    }
    expect(screen.getByRole('checkbox', { name: 'Drawing' })).toBeChecked();
    expect(screen.getByText('1 of 5 done')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
  });

  it('toggling an item updates the progress text', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    await user.click(screen.getByRole('checkbox', { name: 'Plan' }));
    expect(screen.getByRole('checkbox', { name: 'Plan' })).toBeChecked();
    expect(screen.getByText('2 of 5 done')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Drawing' }));
    expect(screen.getByText('1 of 5 done')).toBeInTheDocument();
  });

  it('adds a trimmed task and ignores empty input', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    const input = screen.getByRole('textbox', { name: 'New task' });
    await user.type(input, '   {Enter}');
    expect(screen.getAllByRole('checkbox')).toHaveLength(5);
    await user.type(input, '  Walk the dog ');
    await user.click(screen.getByRole('button', { name: 'Add a task' }));
    expect(screen.getByRole('checkbox', { name: 'Walk the dog' })).not.toBeChecked();
    expect(input).toHaveValue('');
    expect(screen.getByText('1 of 6 done')).toBeInTheDocument();
  });

  it('removes an item', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    await user.click(screen.getByRole('button', { name: 'Remove Coding' }));
    expect(screen.queryByRole('checkbox', { name: 'Coding' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 4 done')).toBeInTheDocument();
  });

  it('accepts custom initial items', () => {
    render(<TabletContent initialItems={[{ id: 'a', text: 'Tea', done: true }]} />);
    expect(screen.getByRole('checkbox', { name: 'Tea' })).toBeChecked();
    expect(screen.getByText('1 of 1 done')).toBeInTheDocument();
  });

  it('rail navigation shows "Coming soon" and Notes returns with state intact', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    const rail = screen.getByRole('navigation', { name: 'Study Plans' });
    expect(within(rail).getAllByRole('button')).toHaveLength(6);
    expect(within(rail).getAllByRole('button')[0]).toHaveAccessibleName('Study Plans');
    expect(within(rail).getByRole('button', { name: 'Notes' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('checkbox', { name: 'Plan' }));
    await user.click(within(rail).getByRole('button', { name: 'Calendar' }));
    expect(within(rail).getByRole('button', { name: 'Calendar' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Calendar' })).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Plan' })).not.toBeInTheDocument();

    await user.click(within(rail).getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();

    await user.click(within(rail).getByRole('button', { name: 'Notes' }));
    expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Plan' })).toBeChecked();
  });

  it('has a drawing canvas and a clear button that work without a 2D context', async () => {
    const user = userEvent.setup();
    render(<TabletContent />);
    const canvas = screen.getByRole('img', { name: /drawing area/i });
    expect(canvas.tagName).toBe('CANVAS');
    await user.pointer([
      { keys: '[MouseLeft>]', target: canvas, coords: { clientX: 10, clientY: 10 } },
      { target: canvas, coords: { clientX: 40, clientY: 30 } },
      { keys: '[/MouseLeft]', target: canvas },
    ]);
    await user.click(screen.getByRole('button', { name: 'Clear drawing' }));
    expect(screen.getByRole('button', { name: 'Clear drawing' })).toBeInTheDocument();
  });
});
