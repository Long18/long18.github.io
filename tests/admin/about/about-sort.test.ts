import { describe, expect, it } from 'vitest';

import { adjacentSortSwap, nextSortValue, rowsBySort } from '../../../src/admin/about/about-sort';

describe('about-sort', () => {
  it('orders rows by sort then id', () => {
    const rows = [
      { id: 'b', sort: 2 },
      { id: 'a', sort: 1 },
      { id: 'c', sort: 2 },
    ];
    expect(rowsBySort(rows).map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('swaps adjacent sort values', () => {
    const rows = [
      { id: 'a', sort: 0 },
      { id: 'b', sort: 1 },
    ];
    const patch = adjacentSortSwap(rows, 'b', 'up');
    expect(patch).toEqual([
      { id: 'b', sort: 0 },
      { id: 'a', sort: 1 },
    ]);
  });

  it('picks next sort', () => {
    expect(nextSortValue([{ id: 'x', sort: 3 }])).toBe(4);
    expect(nextSortValue([])).toBe(0);
  });
});