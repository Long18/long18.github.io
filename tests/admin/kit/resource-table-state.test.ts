import { describe, expect, it } from 'vitest';

import {
  countMovedRows,
  insertAfterDrag,
  moveRowInOrder,
  nextSort,
} from '../../../src/admin/kit/resource-table-state';

describe('nextSort', () => {
  it('cycles asc, desc, off', () => {
    expect(nextSort(null, 'name')).toEqual({ columnId: 'name', direction: 'asc' });
    expect(nextSort({ columnId: 'name', direction: 'asc' }, 'name')).toEqual({
      columnId: 'name',
      direction: 'desc',
    });
    expect(nextSort({ columnId: 'name', direction: 'desc' }, 'name')).toBeNull();
  });

  it('resets when changing column', () => {
    expect(nextSort({ columnId: 'a', direction: 'desc' }, 'b')).toEqual({
      columnId: 'b',
      direction: 'asc',
    });
  });
});

describe('moveRowInOrder', () => {
  const order = ['a', 'b', 'c'];

  it('swaps neighbors', () => {
    expect(moveRowInOrder(order, 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moveRowInOrder(order, 'b', 1)).toEqual(['a', 'c', 'b']);
  });

  it('no-ops at bounds', () => {
    expect(moveRowInOrder(order, 'a', -1)).toEqual(order);
    expect(moveRowInOrder(order, 'c', 1)).toEqual(order);
  });
});

describe('countMovedRows', () => {
  it('counts positions that changed', () => {
    expect(countMovedRows(['a', 'b', 'c'], ['a', 'b', 'c'])).toBe(0);
    expect(countMovedRows(['a', 'b', 'c'], ['b', 'a', 'c'])).toBe(2);
  });
});

describe('insertAfterDrag', () => {
  it('moves dragged id before or after target', () => {
    expect(insertAfterDrag(['a', 'b', 'c'], 'c', 'a', false)).toEqual(['c', 'a', 'b']);
    expect(insertAfterDrag(['a', 'b', 'c'], 'a', 'c', true)).toEqual(['b', 'c', 'a']);
  });
});