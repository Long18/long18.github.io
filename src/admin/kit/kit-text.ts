/** Shared kit copy (keep new strings here; shk.5 owns admin-text.ts). */

export const kitText = {
  searchPlaceholder: 'Search…',
  nothingMatches: 'Nothing matches.',
  resultCount: (n: number) => `${n} result${n === 1 ? '' : 's'}`,
  rowsPerPage: 'Rows per page',
  pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
  prevPage: 'Previous page',
  nextPage: 'Next page',
  closeDetail: 'Close',
  detailTitle: 'Detail',
  moveUp: 'Move up',
  moveDown: 'Move down',
  dragHandle: 'Drag to reorder',
  reorderIdle: 'Drag a row by ⋮⋮, or use ↑ ↓.',
  movedCount: (n: number) => `${n} moved`,
  saveOrder: 'Save order',
  cancel: 'Cancel',
  sortColumn: (label: string) => `Sort by ${label}`,
  toastRegion: 'Notices (F8)',
  dismiss: 'Dismiss',
} as const;