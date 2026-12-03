import { describe, expect, it } from 'vitest';
import { countDone, DEFAULT_TODAY_ITEMS, nextTodayId, todayReducer } from './todayModel';

describe('todayModel', () => {
  it('has the five default items with only Drawing done', () => {
    expect(DEFAULT_TODAY_ITEMS.map((i) => i.text)).toEqual(['Plan', 'Coding', 'Japanese', 'Reading', 'Drawing']);
    expect(DEFAULT_TODAY_ITEMS.filter((i) => i.done).map((i) => i.text)).toEqual(['Drawing']);
    expect(countDone(DEFAULT_TODAY_ITEMS)).toBe(1);
  });

  it('toggles an item without mutating the input', () => {
    const next = todayReducer(DEFAULT_TODAY_ITEMS, { type: 'toggle', id: 'plan' });
    expect(next.find((i) => i.id === 'plan')?.done).toBe(true);
    expect(DEFAULT_TODAY_ITEMS.find((i) => i.id === 'plan')?.done).toBe(false);
    expect(next).not.toBe(DEFAULT_TODAY_ITEMS);
  });

  it('toggling an unknown id changes nothing', () => {
    expect(todayReducer(DEFAULT_TODAY_ITEMS, { type: 'toggle', id: 'nope' })).toEqual(DEFAULT_TODAY_ITEMS);
  });

  it('adds a trimmed item with a fresh id', () => {
    const next = todayReducer(DEFAULT_TODAY_ITEMS, { type: 'add', text: '  Walk  ' });
    expect(next).toHaveLength(6);
    expect(next[5]).toEqual({ id: 'task-1', text: 'Walk', done: false });
    const again = todayReducer(next, { type: 'add', text: 'Tea' });
    expect(again[6]?.id).toBe('task-2');
  });

  it('ignores empty or whitespace-only text', () => {
    expect(todayReducer(DEFAULT_TODAY_ITEMS, { type: 'add', text: '   ' })).toBe(DEFAULT_TODAY_ITEMS);
  });

  it('generates ids that never collide after removals', () => {
    const state = [
      { id: 'task-1', text: 'A', done: false },
      { id: 'task-7', text: 'B', done: false },
    ];
    expect(nextTodayId(state)).toBe('task-8');
    expect(nextTodayId([])).toBe('task-1');
  });

  it('removes an item by id', () => {
    const next = todayReducer(DEFAULT_TODAY_ITEMS, { type: 'remove', id: 'coding' });
    expect(next.map((i) => i.text)).toEqual(['Plan', 'Japanese', 'Reading', 'Drawing']);
  });
});
