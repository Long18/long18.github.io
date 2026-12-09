import type { MediaAsset, MediaFolder, MediaSelection, MoveResult } from '../data/media-types';
import type { MediaIndex, MediaRow } from './media-index';

/** What an action on a row works on: the whole selection when the row is in it, else the row alone. */
export function targetIds(row: MediaRow, selected: ReadonlySet<string>): string[] {
  return selected.has(row.id) ? [...selected] : [row.id];
}

export function selectionOf(ids: Iterable<string>, index: MediaIndex): MediaSelection {
  const folderIds: string[] = [];
  const assetIds: string[] = [];
  for (const id of ids) (index.folders.has(id) ? folderIds : assetIds).push(id);
  return { folderIds, assetIds };
}

export const selectionSize = (s: MediaSelection) => s.folderIds.length + s.assetIds.length;

/** False for a folder going inside itself, and for a move to where the items already are (a copy there is fine). */
export function canDropInto(
  index: MediaIndex,
  folderIds: readonly string[],
  targetId: string | null,
  sourceId: string | null,
  copy = false,
): boolean {
  if (!copy && targetId === sourceId) return false;
  const moving = new Set(folderIds);
  for (let at = targetId; at; at = index.folders.get(at)?.parent_id ?? null) {
    if (moving.has(at)) return false;
  }
  return true;
}

/** Undo of a move: each item back to the folder it came from, one call per folder. */
export function undoGroups(moved: MoveResult['moved']): { targetId: string | null; selection: MediaSelection }[] {
  const groups = new Map<string | null, MediaSelection>();
  for (const m of moved) {
    const group = groups.get(m.from) ?? { folderIds: [], assetIds: [] };
    (m.type === 'folder' ? group.folderIds : group.assetIds).push(m.id);
    groups.set(m.from, group);
  }
  return [...groups].map(([targetId, selection]) => ({ targetId, selection }));
}

export type TrashRow = {
  kind: 'folder' | 'asset';
  id: string;
  name: string;
  deletedAt: string;
  daysLeft: number;
  /** Files it holds: 1 for a file. */
  items: number;
  size: number;
  /** Where Restore puts it: its old folder, or null (All files) when that folder is gone. */
  restoreTo: string | null;
};

const DAY = 86_400_000;

/** One row per thing the owner trashed (a folder carries everything that went with it), newest first. */
export function trashRows(index: MediaIndex, folders: MediaFolder[], assets: MediaAsset[], now: number): TrashRow[] {
  const daysLeft = (purge: string | null) => (purge ? Math.max(0, Math.ceil((Date.parse(purge) - now) / DAY)) : 0);
  const restoreTo = (parent: string | null) => (parent && index.folders.has(parent) ? parent : null);
  const rows: TrashRow[] = [];
  for (const f of folders) {
    if (f.trash_root !== f.id || !f.deleted_at) continue;
    const inside = assets.filter((a) => a.trash_root === f.id && a.status === 'ready');
    rows.push({
      kind: 'folder',
      id: f.id,
      name: f.name,
      deletedAt: f.deleted_at,
      daysLeft: daysLeft(f.purge_after),
      items: inside.length,
      size: inside.reduce((n, a) => n + (a.size_bytes ?? 0), 0),
      restoreTo: restoreTo(f.parent_id),
    });
  }
  for (const a of assets) {
    if (a.trash_root !== a.id || !a.deleted_at || a.status !== 'ready') continue;
    rows.push({
      kind: 'asset',
      id: a.id,
      name: a.name,
      deletedAt: a.deleted_at,
      daysLeft: daysLeft(a.purge_after),
      items: 1,
      size: a.size_bytes ?? 0,
      restoreTo: restoreTo(a.folder_id),
    });
  }
  return rows.sort((x, y) => y.deletedAt.localeCompare(x.deletedAt));
}
