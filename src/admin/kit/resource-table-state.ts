import type { ReactNode } from 'react';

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
  /** Text used to search and sort; also shown when there is no render. */
  getValue: (row: T) => string;
  /** What the cell shows, when it is more than the text (a cover, a badge). */
  render?: (row: T) => ReactNode;
  /** Cell class: 'num' for figures, 'thumb' for covers. */
  className?: string;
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
    // numeric: "9" sorts before "10" in count columns.
    return dir * col.getValue(a).localeCompare(col.getValue(b), undefined, { numeric: true, sensitivity: 'base' });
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

export function moveRowInOrder(order: string[], id: string, delta: -1 | 1): string[] {
  const index = order.indexOf(id);
  if (index < 0) return order;
  const target = index + delta;
  if (target < 0 || target >= order.length) return order;
  const next = [...order];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function countMovedRows(saved: string[], current: string[]): number {
  return current.filter((id, index) => saved[index] !== id).length;
}

export function insertAfterDrag(
  order: string[],
  draggedId: string,
  targetId: string,
  placeAfter: boolean,
): string[] {
  if (draggedId === targetId) return order;
  const without = order.filter((id) => id !== draggedId);
  const targetIndex = without.indexOf(targetId);
  if (targetIndex < 0) return order;
  const insertAt = placeAfter ? targetIndex + 1 : targetIndex;
  const next = [...without];
  next.splice(insertAt, 0, draggedId);
  return next;
}

export function listIsNarrowed(search: string, sort: ColumnSort, narrowedByFilter: boolean): boolean {
  return narrowedByFilter || Boolean(search.trim()) || sort !== null;
}
