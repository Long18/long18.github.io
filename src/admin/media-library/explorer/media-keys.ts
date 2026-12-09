export type ExplorerKeyAction = 'open' | 'rename' | 'preview' | 'up' | 'next' | 'previous' | 'select-all' | null;

type KeyLike = { key: string; altKey: boolean; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean };

/** Keys on a focused item. Later phases add copy, cut, paste, duplicate and delete. */
export function explorerKeyAction(e: KeyLike): ExplorerKeyAction {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'a') return 'select-all';
  if (e.key === 'Enter') return 'open';
  if (e.key === 'F2') return 'rename';
  if (e.key === ' ') return 'preview';
  if (e.key === 'Backspace' || (e.altKey && e.key === 'ArrowUp')) return 'up';
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') return 'next';
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') return 'previous';
  return null;
}
