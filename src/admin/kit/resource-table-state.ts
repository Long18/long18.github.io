export type SortDirection = 'asc' | 'desc';

export type ColumnSort = {
  columnId: string;
  direction: SortDirection;
} | null;

export function nextSort(
  current: ColumnSort,
  columnId: string,
): ColumnSort {
  if (!current || current.columnId !== columnId) {
    return { columnId, direction: 'asc' };
  }
  if (current.direction === 'asc') {
    return { columnId, direction: 'desc' };
  }
  return null;
}

export type TableColumn<T> = {
  id: string;
  /** Header text; falls back to the id. */
  label?: string;
  getValue: (row: T) => string;
  sortable?: boolean;
};

export function filterRows<T>(
  rows: T[],
  search: string,
  columns: TableColumn<T>[],
): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) =>
    columns.some((col) => col.getValue(row).toLowerCase().includes(q)),
  );
}

export function sortRows<T>(
  rows: T[],
  sort: ColumnSort,
  columns: TableColumn<T>[],
): T[] {
  if (!sort) return rows;
  const col = columns.find((c) => c.id === sort.columnId);
  if (!col) return rows;
  const dir = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = col.getValue(a).toLowerCase();
    const bv = col.getValue(b).toLowerCase();
    if (av < bv) return -dir;
    if (av > bv) return dir;
    return 0;
  });
}

export function pageRows<T>(rows: T[], page: number, pageSize: number): T[] {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize) || 1);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

export function totalPages(rowCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(rowCount / pageSize) || 1);
}