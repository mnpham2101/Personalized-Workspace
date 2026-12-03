/** Checklist model for the tablet's "Today" note. Pure and framework-free. */

export interface TodayItem {
  readonly id: string;
  readonly text: string;
  readonly done: boolean;
}

export type TodayState = readonly TodayItem[];

export type TodayAction =
  | { readonly type: 'toggle'; readonly id: string }
  | { readonly type: 'add'; readonly text: string }
  | { readonly type: 'remove'; readonly id: string };

export const DEFAULT_TODAY_ITEMS: TodayState = [
  { id: 'plan', text: 'Plan', done: false },
  { id: 'coding', text: 'Coding', done: false },
  { id: 'japanese', text: 'Japanese', done: false },
  { id: 'reading', text: 'Reading', done: false },
  { id: 'drawing', text: 'Drawing', done: true },
];

const GENERATED_ID = /^task-(\d+)$/;

/** Deterministic id: one past the highest generated id in the list, so the reducer stays pure. */
export function nextTodayId(state: TodayState): string {
  let max = 0;
  for (const item of state) {
    const match = GENERATED_ID.exec(item.id);
    const n = match?.[1] === undefined ? 0 : Number(match[1]);
    if (n > max) max = n;
  }
  return `task-${max + 1}`;
}

export function todayReducer(state: TodayState, action: TodayAction): TodayState {
  switch (action.type) {
    case 'toggle':
      return state.map((item) => (item.id === action.id ? { ...item, done: !item.done } : item));
    case 'add': {
      const text = action.text.trim();
      if (text === '') return state;
      return [...state, { id: nextTodayId(state), text, done: false }];
    }
    case 'remove':
      return state.filter((item) => item.id !== action.id);
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}

export function countDone(state: TodayState): number {
  return state.reduce((n, item) => (item.done ? n + 1 : n), 0);
}
