type SortableRow = { id: string; sort: number };

export function rowsBySort<T extends SortableRow>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
}

/** Returns id+sort pairs to persist after moving one row up or down. */
export function adjacentSortSwap<T extends SortableRow>(
  rows: T[],
  id: string,
  direction: 'up' | 'down',
): Array<Pick<T, 'id' | 'sort'>> | null {
  const ordered = rowsBySort(rows);
  const index = ordered.findIndex((r) => r.id === id);
  if (index < 0) return null;
  const otherIndex = direction === 'up' ? index - 1 : index + 1;
  if (otherIndex < 0 || otherIndex >= ordered.length) return null;
  const a = ordered[index]!;
  const b = ordered[otherIndex]!;
  return [
    { id: a.id, sort: b.sort },
    { id: b.id, sort: a.sort },
  ];
}

/** Assign sort 0…n−1 after a drag-reorder gesture. */
export function sortOrderPatches(orderedIds: string[]): Array<{ id: string; sort: number }> {
  return orderedIds.map((id, sort) => ({ id, sort }));
}

export function nextSortValue(rows: SortableRow[]): number {
  if (rows.length === 0) return 0;
  return Math.max(...rows.map((r) => r.sort)) + 1;
}