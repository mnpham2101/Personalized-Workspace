import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NotebookContent, TURN_MS } from './NotebookContent';
import type { NotebookPage } from './notebookData';

const PAGES: readonly NotebookPage[] = [
  { kind: 'diary', date: '1 May', title: 'First entry', lines: ['Hello notebook'], sketch: 'cypress' },
  { kind: 'vocabulary', title: 'Words', entries: [{ term: '散歩', reading: 'さんぽ', meaning: 'a walk' }, { term: 'ノート', meaning: 'notebook' }] },
  { kind: 'concepts', title: 'Ideas', items: [{ name: 'Active recall', explanation: 'test yourself' }] },
  { kind: 'todo', title: 'Chores', items: [{ text: 'Buy ink', done: true }, { text: 'Water plants', done: false }] },
  { kind: 'diary', date: '2 May', title: 'Last entry', lines: ['Goodbye'] },
];

function finishTurn() {
  fireEvent.animationEnd(screen.getByTestId('turning-leaf'));
}

function mockReducedMotion() {
  const original = window.matchMedia.bind(window);
  vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
    const mql = original(query);
    return Object.assign(Object.create(mql) as MediaQueryList, { matches: query.includes('reduce') });
  });
}

describe('NotebookContent', () => {
  it('renders the first spread inside a labelled region', () => {
    render(<NotebookContent pages={PAGES} />);
    expect(screen.getByRole('region', { name: 'Notebook' })).toBeInTheDocument();
    const page1 = screen.getByRole('article', { name: 'Page 1' });
    expect(page1).toHaveTextContent('First entry');
    expect(page1).toHaveTextContent('Hello notebook');
    expect(screen.getByRole('img', { name: /cypress/i })).toBeInTheDocument();
    const page2 = screen.getByRole('article', { name: 'Page 2' });
    expect(page2).toHaveTextContent('散歩');
    expect(page2).toHaveTextContent('さんぽ');
    expect(page2).toHaveTextContent('a walk');
    expect(screen.queryByRole('article', { name: 'Page 3' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 1–2 of 5');
  });

  it('renders the default sample notebook', () => {
    render(<NotebookContent />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent(/^Pages 1–2 of \d+$/);
  });

  it('turns forward and back with the buttons, updating pages and status', async () => {
    const user = userEvent.setup();
    render(<NotebookContent pages={PAGES} />);

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByTestId('turning-leaf')).toBeInTheDocument();
    finishTurn();
    expect(screen.queryByTestId('turning-leaf')).not.toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Page 3' })).toHaveTextContent('Active recall');
    const todo = screen.getByRole('article', { name: 'Page 4' });
    expect(todo).toHaveTextContent('Buy ink');
    expect(todo).toHaveTextContent('(done)');
    expect(screen.queryByRole('article', { name: 'Page 1' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 3–4 of 5');

    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    finishTurn();
    expect(screen.getByRole('article', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 1–2 of 5');
  });

  it('disables the buttons at the ends', async () => {
    const user = userEvent.setup();
    render(<NotebookContent pages={PAGES} initialSpread={1} />);
    const prev = screen.getByRole('button', { name: 'Previous page' });
    const next = screen.getByRole('button', { name: 'Next page' });
    expect(prev).toBeEnabled();
    expect(next).toBeEnabled();

    await user.click(next);
    finishTurn();
    expect(next).toBeDisabled();
    expect(screen.getByRole('article', { name: 'Page 5' })).toHaveTextContent('Last entry');
    expect(screen.getByRole('status')).toHaveTextContent('Page 5 of 5');

    render(<NotebookContent pages={PAGES} initialSpread={0} />);
    expect(screen.getAllByRole('button', { name: 'Previous page' })[1]).toBeDisabled();
  });

  it('clamps an out-of-range initial spread', () => {
    render(<NotebookContent pages={PAGES} initialSpread={42} />);
    expect(screen.getByRole('status')).toHaveTextContent('Page 5 of 5');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('navigates with the arrow keys and ignores them at the ends', async () => {
    const user = userEvent.setup();
    render(<NotebookContent pages={PAGES} />);

    await user.keyboard('{ArrowLeft}');
    expect(screen.queryByTestId('turning-leaf')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    finishTurn();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 3–4 of 5');

    await user.keyboard('{ArrowLeft}');
    finishTurn();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 1–2 of 5');
  });

  it('ignores new turns while a page is turning', () => {
    render(<NotebookContent pages={PAGES} />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    finishTurn();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 3–4 of 5');
  });

  it('finishes the turn by timeout if animationend never fires', () => {
    vi.useFakeTimers();
    try {
      render(<NotebookContent pages={PAGES} />);
      fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
      expect(screen.getByTestId('turning-leaf')).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(TURN_MS + 500);
      });
      expect(screen.queryByTestId('turning-leaf')).not.toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('Pages 3–4 of 5');
    } finally {
      vi.useRealTimers();
    }
  });

  it('switches pages without a turning leaf when reduced motion is preferred', () => {
    mockReducedMotion();
    render(<NotebookContent pages={PAGES} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.queryByTestId('turning-leaf')).not.toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Page 3' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pages 3–4 of 5');
  });
});
