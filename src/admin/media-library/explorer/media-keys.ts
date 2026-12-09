export type ExplorerKeyAction =
  | 'open'
  | 'rename'
  | 'preview'
  | 'up'
  | 'next'
  | 'previous'
  | 'select-all'
  | 'cut'
  | 'copy'
  | 'paste'
  | 'trash'
  | null;

type KeyLike = { key: string; altKey: boolean; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean };

/** Keys on a focused item. Later phases add duplicate and the single-letter shortcuts. */
export function explorerKeyAction(e: KeyLike): ExplorerKeyAction {
  const mod = e.metaKey || e.ctrlKey;
  const key = e.key.toLowerCase();
  if (mod && key === 'a') return 'select-all';
  if (mod && key === 'x') return 'cut';
  if (mod && key === 'c') return 'copy';
  if (mod && key === 'v') return 'paste';
  if (e.key === 'Delete' || (mod && e.key === 'Backspace')) return 'trash';
  if (e.key === 'Enter') return 'open';
  if (e.key === 'F2') return 'rename';
  if (e.key === ' ') return 'preview';
  if (e.key === 'Backspace' || (e.altKey && e.key === 'ArrowUp')) return 'up';
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') return 'next';
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') return 'previous';
  return null;
}
