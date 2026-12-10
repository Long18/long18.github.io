import type { MediaAsset } from '../data/media-types';
import { fileType, type FileType } from '../health/media-health';
import { assetRow, folderRow, type MediaIndex, type MediaRow } from './media-index';

export type MediaFilters = {
  q: string;
  type: FileType | 'all';
  tag: string;
  used: 'all' | 'used' | 'unused';
  /** Modified on or after / on or before, as YYYY-MM-DD (UTC). */
  from: string;
  to: string;
};

export const NO_FILTERS: MediaFilters = { q: '', type: 'all', tag: '', used: 'all', from: '', to: '' };
const KEYS = Object.keys(NO_FILTERS) as (keyof MediaFilters)[];
const TYPES = new Set(['all', 'image', 'video', 'document', 'other']);
const USED = new Set(['all', 'used', 'unused']);

/** Filters live in the URL (`?q=&type=&tag=&used=&from=&to=`), so a search can be linked and survives reload. */
export function filtersFrom(params: URLSearchParams): MediaFilters {
  const get = (k: keyof MediaFilters) => params.get(k) ?? '';
  return {
    q: get('q'),
    type: TYPES.has(get('type')) ? (get('type') as MediaFilters['type']) : 'all',
    tag: get('tag'),
    used: USED.has(get('used')) ? (get('used') as MediaFilters['used']) : 'all',
    from: /^\d{4}-\d{2}-\d{2}$/.test(get('from')) ? get('from') : '',
    to: /^\d{4}-\d{2}-\d{2}$/.test(get('to')) ? get('to') : '',
  };
}

/** The URL params for `filters`, leaving out defaults; the folder is kept, a place (Trash, Activity…) is left. */
export function withFilters(params: URLSearchParams, filters: MediaFilters): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete('place');
  for (const k of KEYS) {
    if (filters[k] && filters[k] !== NO_FILTERS[k]) next.set(k, filters[k]);
    else next.delete(k);
  }
  return next;
}

export const filtersActive = (f: MediaFilters) => KEYS.some((k) => f[k] !== NO_FILTERS[k]);

const liveAssets = (index: MediaIndex) => [...index.childAssets.values()].flat();
const liveFolders = (index: MediaIndex) => [...index.folders.values()];

/**
 * Every file (and, for a name-only search, every folder) in the library that matches, whatever its folder.
 * shortcut: runs over the rows already loaded; move to a database search past a few thousand files.
 */
export function searchRows(index: MediaIndex, f: MediaFilters): MediaRow[] {
  const q = f.q.trim().toLowerCase();
  const fits = (a: MediaAsset) => {
    const used = index.usage.get(a.id) ?? 0;
    const day = a.updated_at.slice(0, 10);
    return (
      (!q || a.name.toLowerCase().includes(q) || (index.tags.get(a.id) ?? []).some((t) => t.toLowerCase().includes(q))) &&
      (f.type === 'all' || fileType(a.mime_type) === f.type) &&
      (!f.tag || (index.tags.get(a.id) ?? []).some((t) => t.toLowerCase() === f.tag.toLowerCase())) &&
      (f.used === 'all' || (f.used === 'used') === used > 0) &&
      (!f.from || day >= f.from) &&
      (!f.to || day <= f.to)
    );
  };
  const nameOnly = q && KEYS.every((k) => k === 'q' || f[k] === NO_FILTERS[k]);
  const folders = nameOnly ? liveFolders(index).filter((x) => x.name.toLowerCase().includes(q)) : [];
  return [...folders.map((x) => folderRow(index, x)), ...liveAssets(index).filter(fits).map((a) => assetRow(index, a))];
}

/** Starred folders and files, most recently starred first. */
export function starredRows(index: MediaIndex): MediaRow[] {
  const folders = liveFolders(index).filter((x) => x.starred_at).map((x) => ({ at: x.starred_at!, row: folderRow(index, x) }));
  const assets = liveAssets(index).filter((a) => a.starred_at).map((a) => ({ at: a.starred_at!, row: assetRow(index, a) }));
  return [...folders, ...assets].sort((a, b) => b.at.localeCompare(a.at)).map((x) => x.row);
}

/** The files changed most recently (uploads, replacements, renames, moves). */
export function recentRows(index: MediaIndex, limit = 50): MediaRow[] {
  return liveAssets(index)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, limit)
    .map((a) => assetRow(index, a));
}
