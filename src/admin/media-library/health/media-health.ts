import type { MediaAsset } from '../data/media-types';
import { folderPath, type MediaIndex } from '../explorer/media-index';

/** Supabase Free plan storage. */
export const STORAGE_QUOTA_BYTES = 1024 ** 3;

export type DuplicateGroup = { checksum: string; keep: MediaAsset; others: MediaAsset[]; wasted: number };
export type StorageSlice = { key: string; label: string; bytes: number };
export type FileType = 'image' | 'video' | 'document' | 'other';

const liveAssets = (index: MediaIndex) => [...index.childAssets.values()].flat();
const bySizeDesc = (a: MediaAsset, b: MediaAsset) => (b.size_bytes ?? 0) - (a.size_bytes ?? 0) || a.name.localeCompare(b.name);

/** Library files nothing uses (repository pages count as use), biggest first. */
export function unusedAssets(index: MediaIndex): MediaAsset[] {
  return liveAssets(index).filter((a) => !index.usage.get(a.id)).sort(bySizeDesc);
}

/**
 * Files with the same bytes. The one kept is the most used, then the oldest; the rest are what Merge trashes.
 * Groups that waste the most space come first.
 */
export function duplicateGroups(index: MediaIndex): DuplicateGroup[] {
  const groups = new Map<string, MediaAsset[]>();
  for (const a of liveAssets(index)) {
    if (!a.checksum_sha256) continue;
    groups.set(a.checksum_sha256, [...(groups.get(a.checksum_sha256) ?? []), a]);
  }
  const used = (a: MediaAsset) => index.usage.get(a.id) ?? 0;
  return [...groups.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([checksum, list]) => {
      const [keep, ...others] = [...list].sort((a, b) => used(b) - used(a) || a.created_at.localeCompare(b.created_at));
      return { checksum, keep: keep!, others, wasted: others.reduce((n, a) => n + (a.size_bytes ?? 0), 0) };
    })
    .sort((a, b) => b.wasted - a.wasted);
}

export function fileType(mime: string | null): FileType {
  if (mime?.startsWith('image/')) return 'image';
  if (mime?.startsWith('video/')) return 'video';
  if (mime === 'application/pdf') return 'document';
  return 'other';
}

function slices(totals: Map<string, StorageSlice>): StorageSlice[] {
  return [...totals.values()].filter((s) => s.bytes > 0).sort((a, b) => b.bytes - a.bytes);
}

/**
 * Where the bucket's bytes go: by top-level folder and by file type. `outside` is what the bucket holds beyond
 * live library files (thumbnails, old versions, the Trash, objects the backfill has not listed).
 */
export function storageSplit(index: MediaIndex, bucketBytes: number, rootLabel: string, typeLabels: Record<FileType, string>) {
  const byFolder = new Map<string, StorageSlice>();
  const byType = new Map<string, StorageSlice>();
  let library = 0;
  for (const a of liveAssets(index)) {
    const bytes = a.size_bytes ?? 0;
    library += bytes;
    const top = folderPath(index, a.folder_id)[0];
    const folderKey = top?.id ?? 'root';
    const f = byFolder.get(folderKey) ?? { key: folderKey, label: top?.name ?? rootLabel, bytes: 0 };
    byFolder.set(folderKey, { ...f, bytes: f.bytes + bytes });
    const type = fileType(a.mime_type);
    const t = byType.get(type) ?? { key: type, label: typeLabels[type], bytes: 0 };
    byType.set(type, { ...t, bytes: t.bytes + bytes });
  }
  return { byFolder: slices(byFolder), byType: slices(byType), library, outside: Math.max(0, bucketBytes - library) };
}
