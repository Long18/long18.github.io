import type { ColumnSort } from '../../kit/resource-table-state';
import type { MediaRow } from './media-index';
import { fileTypeLabel } from './media-format';

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

function compare(a: MediaRow, b: MediaRow, columnId: string): number {
  switch (columnId) {
    case 'size':
      return a.size - b.size;
    case 'modified':
      return a.modified < b.modified ? -1 : a.modified > b.modified ? 1 : 0;
    case 'used':
      return (a.usedIn ?? 0) - (b.usedIn ?? 0);
    case 'type':
      return collator.compare(typeOf(a), typeOf(b));
    default:
      return collator.compare(a.name, b.name);
  }
}

function typeOf(row: MediaRow): string {
  return row.kind === 'folder' ? '' : fileTypeLabel(row.item.mime_type, row.name);
}

/** Folders always first; the sort applies inside each group; ties fall back to the name. */
export function sortRows(rows: MediaRow[], sort: ColumnSort): MediaRow[] {
  const columnId = sort?.columnId ?? 'name';
  const sign = sort?.direction === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
    return sign * compare(a, b, columnId) || collator.compare(a.name, b.name);
  });
}
