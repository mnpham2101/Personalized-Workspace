import type { CSSProperties } from 'react';
import { useEffect, useMemo, useReducer, useRef } from 'react';
import { usePrefersReducedMotion } from '@/state/usePrefersReducedMotion';
import type { NotebookPage, Spread } from './notebookData';
import { NOTEBOOK_PAGES, toSpreads } from './notebookData';
import styles from './NotebookContent.module.css';

export interface NotebookContentProps {
  readonly pages?: readonly NotebookPage[];
  /** Zero-based spread shown first; clamped into range. */
  readonly initialSpread?: number;
}

/** Duration of one page turn (FE-04.2). */
export const TURN_MS = 700;
const TURN_FALLBACK_MS = TURN_MS + 200;

type TurnDirection = 'forward' | 'backward';
type TurnState = 'idle' | { readonly turning: TurnDirection };

interface NotebookState {
  readonly spread: number;
  readonly turn: TurnState;
}

type NotebookAction =
  | { readonly type: 'turn'; readonly direction: TurnDirection; readonly spreadCount: number; readonly animate: boolean }
  | { readonly type: 'finish' };

function step(direction: TurnDirection): number {
  return direction === 'forward' ? 1 : -1;
}

function notebookReducer(state: NotebookState, action: NotebookAction): NotebookState {
  switch (action.type) {
    case 'turn': {
      if (state.turn !== 'idle') return state;
      const target = state.spread + step(action.direction);
      if (target < 0 || target >= action.spreadCount) return state;
      return action.animate ? { spread: state.spread, turn: { turning: action.direction } } : { spread: target, turn: 'idle' };
    }
    case 'finish': {
      if (state.turn === 'idle') return state;
      return { spread: state.spread + step(state.turn.turning), turn: 'idle' };
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function statusText(spreadIndex: number, spread: Spread | undefined, total: number): string {
  if (spread === undefined) return 'Empty notebook';
  const first = spreadIndex * 2 + 1;
  return spread[1] === undefined ? `Page ${first} of ${total}` : `Pages ${first}–${first + 1} of ${total}`;
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)
  );
}

type Side = 'left' | 'right';

interface PageSlot {
  readonly page: NotebookPage | undefined;
  readonly number: number;
}

function slot(spreads: readonly Spread[], spreadIndex: number, side: Side): PageSlot {
  const spread = spreads[spreadIndex];
  return { page: spread?.[side === 'left' ? 0 : 1], number: spreadIndex * 2 + (side === 'left' ? 1 : 2) };
}

export function NotebookContent({ pages = NOTEBOOK_PAGES, initialSpread = 0 }: NotebookContentProps) {
  const spreads = useMemo(() => toSpreads(pages), [pages]);
  const spreadCount = spreads.length;
  const reducedMotion = usePrefersReducedMotion();
  const [state, dispatch] = useReducer(notebookReducer, undefined, () => ({
    spread: clamp(initialSpread, 0, Math.max(spreadCount - 1, 0)),
    turn: 'idle' as const,
  }));
  const { spread, turn } = state;

  const canGoBack = spread > 0;
  const canGoForward = spread < spreadCount - 1;

  // Keyboard navigation: ArrowLeft / ArrowRight.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isEditable(event.target)) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      dispatch({ type: 'turn', direction: event.key === 'ArrowRight' ? 'forward' : 'backward', spreadCount, animate: !reducedMotion });
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [spreadCount, reducedMotion]);

  // End the turn on the leaf's animationend (a native listener: React's synthetic
  // onAnimationEnd may bind a vendor-prefixed name), with a timeout fallback in case
  // the event never fires (hidden tab, unsupported CSS…).
  const leafRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (turn === 'idle') return;
    const finish = () => {
      dispatch({ type: 'finish' });
    };
    const leafEl = leafRef.current;
    const onAnimationEnd = (event: AnimationEvent) => {
      if (event.target === leafEl) finish();
    };
    leafEl?.addEventListener('animationend', onAnimationEnd);
    const timer = window.setTimeout(finish, TURN_FALLBACK_MS);
    return () => {
      leafEl?.removeEventListener('animationend', onAnimationEnd);
      window.clearTimeout(timer);
    };
  }, [turn]);

  function go(direction: TurnDirection) {
    dispatch({ type: 'turn', direction, spreadCount, animate: !reducedMotion });
  }

  // Which pages lie flat while (or without) a leaf turning over them.
  let left: PageSlot;
  let right: PageSlot;
  let leaf: { readonly direction: TurnDirection; readonly front: PageSlot; readonly back: PageSlot } | null = null;
  if (turn === 'idle') {
    left = slot(spreads, spread, 'left');
    right = slot(spreads, spread, 'right');
  } else if (turn.turning === 'forward') {
    left = slot(spreads, spread, 'left');
    right = slot(spreads, spread + 1, 'right');
    leaf = { direction: 'forward', front: slot(spreads, spread, 'right'), back: slot(spreads, spread + 1, 'left') };
  } else {
    left = slot(spreads, spread - 1, 'left');
    right = slot(spreads, spread, 'right');
    leaf = { direction: 'backward', front: slot(spreads, spread, 'left'), back: slot(spreads, spread - 1, 'right') };
  }

  const style: CSSProperties & Record<'--turn-ms', string> = { '--turn-ms': `${TURN_MS}ms` };

  return (
    <div className={styles.root} role="region" aria-label="Notebook" style={style} data-turning={turn === 'idle' ? 'idle' : turn.turning}>
      <div className={styles.stage}>
        <div className={styles.spread}>
          <div key={reducedMotion ? spread : 'static'} className={reducedMotion ? `${styles.sheets} ${styles.fade}` : styles.sheets}>
            <NotebookPageView slot={left} side="left" />
            <NotebookPageView slot={right} side="right" />
          </div>
          {leaf !== null && (
            <div
              className={`${styles.leaf} ${leaf.direction === 'forward' ? styles.leafForward : styles.leafBackward}`}
              aria-hidden="true"
              data-testid="turning-leaf"
              ref={leafRef}
            >
              <div className={`${styles.face} ${styles.faceFront}`}>
                <NotebookPageView slot={leaf.front} side={leaf.direction === 'forward' ? 'right' : 'left'} />
              </div>
              <div className={`${styles.face} ${styles.faceBack}`}>
                <NotebookPageView slot={leaf.back} side={leaf.direction === 'forward' ? 'left' : 'right'} />
              </div>
            </div>
          )}
          <Spiral />
        </div>

        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navButton}
            aria-label="Previous page"
            disabled={!canGoBack}
            onClick={() => {
              go('backward');
            }}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.navButton}
            aria-label="Next page"
            disabled={!canGoForward}
            onClick={() => {
              go('forward');
            }}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {statusText(spread, spreads[spread], pages.length)}
      </p>
    </div>
  );
}

const RING_COUNT = 16;
const RINGS = Array.from({ length: RING_COUNT }, (_, i) => i);

function Spiral() {
  return (
    <div className={styles.spiral} aria-hidden="true">
      {RINGS.map((i) => (
        <span key={i} className={styles.ring} />
      ))}
    </div>
  );
}

interface NotebookPageViewProps {
  readonly slot: PageSlot;
  readonly side: Side;
}

function NotebookPageView({ slot: { page, number }, side }: NotebookPageViewProps) {
  const sideClass = side === 'left' ? styles.left : styles.right;
  if (page === undefined) {
    return <div className={`${styles.page} ${sideClass}`} aria-hidden="true" />;
  }
  return (
    <article className={`${styles.page} ${sideClass}`} aria-label={`Page ${number}`}>
      <div className={styles.content}>
        <PageBody page={page} />
      </div>
      <span className={styles.pageNumber} aria-hidden="true">
        {number}
      </span>
    </article>
  );
}

function PageBody({ page }: { readonly page: NotebookPage }) {
  switch (page.kind) {
    case 'diary':
      return (
        <>
          <header className={styles.header}>
            <h2 className={styles.title}>{page.title}</h2>
            <span className={styles.date}>{page.date}</span>
          </header>
          {page.lines.map((line, i) => (
            <p key={i} className={styles.line}>
              {line}
            </p>
          ))}
          {page.sketch === 'cypress' && <CypressSketch />}
        </>
      );
    case 'vocabulary':
      return (
        <>
          <header className={styles.header}>
            <h2 className={styles.title}>{page.title}</h2>
          </header>
          <dl className={styles.vocab}>
            {page.entries.map((entry) => (
              <div key={entry.term} className={styles.vocabRow}>
                <dt className={styles.term}>{entry.term}</dt>
                <dd className={styles.reading}>{entry.reading ?? ''}</dd>
                <dd className={styles.meaning}>— {entry.meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      );
    case 'concepts':
      return (
        <>
          <header className={styles.header}>
            <h2 className={styles.title}>{page.title}</h2>
          </header>
          {page.items.map((item) => (
            <p key={item.name} className={styles.line}>
              <strong className={styles.conceptName}>{item.name}</strong> — {item.explanation}
            </p>
          ))}
        </>
      );
    case 'todo':
      return (
        <>
          <header className={styles.header}>
            <h2 className={styles.title}>{page.title}</h2>
          </header>
          <ul className={styles.todo}>
            {page.items.map((item) => (
              <li key={item.text} className={item.done ? `${styles.todoItem} ${styles.done}` : styles.todoItem}>
                <CheckBox checked={item.done} />
                <span className={styles.todoText}>{item.text}</span>
                <span className="visually-hidden">{item.done ? ' (done)' : ' (to do)'}</span>
              </li>
            ))}
          </ul>
        </>
      );
    default: {
      const unreachable: never = page;
      return unreachable;
    }
  }
}

function CheckBox({ checked }: { readonly checked: boolean }) {
  return (
    <svg className={styles.checkbox} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 5.2c4.8-.6 10-.5 15 .1.4 4.6.3 9.2-.2 13.8-4.9.5-9.8.5-14.6 0-.5-4.6-.6-9.3-.2-13.9z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {checked && <path d="M7.5 12.5l3.2 3.6c2.4-4.6 5.4-8.4 9.3-11.6" fill="none" stroke="var(--color-ink-900)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/** A tiny pencil sketch: Tuscan hills with cypress trees. */
function CypressSketch() {
  return (
    <svg className={styles.sketch} viewBox="0 0 220 90" role="img" aria-label="Pencil sketch of cypress trees on a hill">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 78c30-14 58-22 92-16s58 2 84-10 30-6 40-4" strokeWidth="1.3" />
        <path d="M6 86c40-8 80-10 120-6s70 0 92-4" strokeWidth="1" opacity="0.7" />
        <path d="M40 66c-3-10-2-26 3-40 5 14 6 30 3 40" strokeWidth="1.3" />
        <path d="M43 30l0 34M41 44l4-3M41 52l5-3" strokeWidth="0.7" opacity="0.6" />
        <path d="M58 63c-3-8-2-21 2-32 4 11 5 24 2 32" strokeWidth="1.2" />
        <path d="M72 62c-2-7-1-17 2-25 3 8 4 18 2 25" strokeWidth="1.1" />
        <path d="M150 56c-3-9-2-23 3-35 5 12 6 26 3 35" strokeWidth="1.3" />
        <path d="M164 54c-2-7-1-17 2-25 3 8 4 18 2 25" strokeWidth="1.1" />
        <path d="M104 60v-12h22v10M102 48l13-8 13 8M110 60v-6h5v6M118 51h4" strokeWidth="1.1" />
        <path d="M184 20a8 8 0 1 0 0.1 0" strokeWidth="0.9" opacity="0.6" />
      </g>
    </svg>
  );
}
