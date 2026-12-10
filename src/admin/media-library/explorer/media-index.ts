import type { MediaAsset, MediaFolder } from '../data/media-types';

export type FolderStats = { size: number; modified: string; items: number };

export type MediaIndex = {
  folders: Map<string, MediaFolder>;
  childFolders: Map<string | null, MediaFolder[]>;
  childAssets: Map<string | null, MediaAsset[]>;
  /** Size and latest change of everything under a folder, and how many files it holds. */
  stats: Map<string, FolderStats>;
  /** How many places use each asset. */
  usage: Map<string, number>;
  /** Tag names on each asset, and every tag in use, sorted. */
  tags: Map<string, string[]>;
  tagNames: string[];
};

export type MediaRow =
  | { kind: 'folder'; id: string; name: string; size: number; modified: string; items: number; usedIn: null; item: MediaFolder }
  | { kind: 'asset'; id: string; name: string; size: number; modified: string; items: 1; usedIn: number; item: MediaAsset };

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Live folders and ready files, grouped by parent, with recursive folder totals. */
export function buildMediaIndex(
  folders: MediaFolder[],
  assets: MediaAsset[],
  usage: { asset_id: string }[],
  assetTags: { asset_id: string; name: string }[] = [],
): MediaIndex {
  const live = folders.filter((f) => !f.deleted_at);
  const byId = new Map(live.map((f) => [f.id, f]));
  const childFolders = new Map<string | null, MediaFolder[]>();
  const childAssets = new Map<string | null, MediaAsset[]>();
  for (const f of live) push(childFolders, f.parent_id && byId.has(f.parent_id) ? f.parent_id : null, f);
  for (const a of assets) {
    if (a.deleted_at || a.status !== 'ready') continue;
    push(childAssets, a.folder_id && byId.has(a.folder_id) ? a.folder_id : null, a);
  }
  const counts = new Map<string, number>();
  for (const u of usage) counts.set(u.asset_id, (counts.get(u.asset_id) ?? 0) + 1);

  const stats = new Map<string, FolderStats>();
  const visit = (folder: MediaFolder): FolderStats => {
    const known = stats.get(folder.id);
    if (known) return known;
    const result: FolderStats = { size: 0, modified: folder.updated_at, items: 0 };
    stats.set(folder.id, result); // guards a cycle in bad data
    for (const a of childAssets.get(folder.id) ?? []) {
      result.size += a.size_bytes ?? 0;
      result.items += 1;
      if (a.updated_at > result.modified) result.modified = a.updated_at;
    }
    for (const child of childFolders.get(folder.id) ?? []) {
      const sub = visit(child);
      result.size += sub.size;
      result.items += sub.items;
      if (sub.modified > result.modified) result.modified = sub.modified;
    }
    return result;
  };
  live.forEach(visit);
  const tags = new Map<string, string[]>();
  for (const t of assetTags) push(tags, t.asset_id, t.name);
  const tagNames = [...new Set(assetTags.map((t) => t.name))].sort((a, b) => a.localeCompare(b));
  return { folders: byId, childFolders, childAssets, stats, usage: counts, tags, tagNames };
}

/** Rows shown inside one folder (null is the top). */
export function rowsIn(index: MediaIndex, folderId: string | null): MediaRow[] {
  const folders = (index.childFolders.get(folderId) ?? []).map((f) => folderRow(index, f));
  const assets = (index.childAssets.get(folderId) ?? []).map((a) => assetRow(index, a));
  return [...folders, ...assets];
}

export function folderRow(index: MediaIndex, f: MediaFolder): MediaRow {
  const s = index.stats.get(f.id);
  return {
    kind: 'folder',
    id: f.id,
    name: f.name,
    size: s?.size ?? 0,
    modified: s?.modified ?? f.updated_at,
    items: s?.items ?? 0,
    usedIn: null,
    item: f,
  };
}

export function assetRow(index: MediaIndex, a: MediaAsset): MediaRow {
  return {
    kind: 'asset',
    id: a.id,
    name: a.name,
    size: a.size_bytes ?? 0,
    modified: a.updated_at,
    items: 1,
    usedIn: index.usage.get(a.id) ?? 0,
    item: a,
  };
}

/** Folders from the top down to `folderId`. */
export function folderPath(index: MediaIndex, folderId: string | null): MediaFolder[] {
  const path: MediaFolder[] = [];
  const seen = new Set<string>();
  for (let id = folderId; id && !seen.has(id); ) {
    seen.add(id);
    const folder = index.folders.get(id);
    if (!folder) break;
    path.unshift(folder);
    id = folder.parent_id;
  }
  return path;
}
