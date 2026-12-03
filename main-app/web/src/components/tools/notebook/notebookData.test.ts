import { describe, expect, it } from 'vitest';
import { NOTEBOOK_PAGES, toSpreads } from './notebookData';

describe('toSpreads', () => {
  it('pairs an even number of pages', () => {
    expect(toSpreads(['a', 'b', 'c', 'd'])).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });

  it('leaves the last right page empty for an odd count', () => {
    expect(toSpreads([1, 2, 3])).toEqual([
      [1, 2],
      [3, undefined],
    ]);
  });

  it('returns no spreads for no pages', () => {
    expect(toSpreads([])).toEqual([]);
  });

  it('turns the sample notebook into at least three spreads', () => {
    expect(NOTEBOOK_PAGES.length).toBeGreaterThanOrEqual(6);
    expect(toSpreads(NOTEBOOK_PAGES).length).toBeGreaterThanOrEqual(3);
  });
});
