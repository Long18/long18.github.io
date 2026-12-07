import { describe, expect, it } from 'vitest';

import { sortRows, type TableColumn } from '../../src/admin/kit/resource-table-state';

describe('sortRows', () => {
  it('sorts numbers by value, not as text', () => {
    const columns = [{ id: 'n', getValue: (row: { n: number }) => String(row.n) }] as TableColumn<{ n: number }>[];
    const rows = [{ n: 10 }, { n: 9 }, { n: 100 }];
    expect(sortRows(rows, { columnId: 'n', direction: 'asc' }, columns).map((r) => r.n)).toEqual([9, 10, 100]);
  });
});
