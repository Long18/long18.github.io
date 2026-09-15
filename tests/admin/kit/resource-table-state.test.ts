import { describe, expect, it } from 'vitest';

import {
  filterRows,
  nextSort,
  pageRows,
  totalPages,
  type TableColumn,
} from '../../../src/admin/kit/resource-table-state';

type Row = { id: string; name: string; year: string };

const columns: TableColumn<Row>[] = [
  { id: 'Name', getValue: (r) => r.name, sortable: true },
  { id: 'Year', getValue: (r) => r.year, sortable: true },
];

const rows: Row[] = [
  { id: 'a', name: 'Alpha', year: '2024' },
  { id: 'b', name: 'Beta', year: '2023' },
  { id: 'c', name: 'Gamma', year: '2025' },
];

describe('nextSort', () => {
  it('cycles asc → desc → off', () => {
    const asc = nextSort(null, 'Name');
    expect(asc).toEqual({ columnId: 'Name', direction: 'asc' });
    const desc = nextSort(asc, 'Name');
    expect(desc).toEqual({ columnId: 'Name', direction: 'desc' });
    expect(nextSort(desc, 'Name')).toBeNull();
  });

  it('resets to asc when column changes', () => {
    expect(nextSort({ columnId: 'Year', direction: 'desc' }, 'Name')).toEqual({
      columnId: 'Name',
      direction: 'asc',
    });
  });
});

describe('filterRows', () => {
  it('filters by any column value', () => {
    expect(filterRows(rows, 'beta', columns)).toHaveLength(1);
    expect(filterRows(rows, '2025', columns)).toHaveLength(1);
    expect(filterRows(rows, 'zzz', columns)).toHaveLength(0);
  });
});

describe('pageRows', () => {
  it('respects bounds on empty and short lists', () => {
    expect(pageRows([], 5, 10)).toEqual([]);
    expect(pageRows(rows, 0, 10)).toEqual(rows);
    expect(pageRows(rows, 99, 10)).toEqual(rows);
    expect(pageRows(rows, 1, 2)).toEqual(rows.slice(0, 2));
    expect(pageRows(rows, 2, 2)).toEqual([rows[2]]);
  });

  it('totalPages is at least 1', () => {
    expect(totalPages(0, 10)).toBe(1);
    expect(totalPages(25, 10)).toBe(3);
  });
});