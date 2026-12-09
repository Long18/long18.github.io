import type { MediaAsset, MediaUsage } from '../data/media-types';
import { mediaLibraryText as m } from '../media-library-text';

export type ProjectMediaItem = { key: string; assetId: string; name: string; href: string };
export type ProjectMediaGroup = { field: string; label: string; items: ProjectMediaItem[] };

const ORDER = ['cover', 'hero', 'block'];

/** Opens the library in the asset's folder with the asset selected. */
export function libraryHref(asset: Pick<MediaAsset, 'id' | 'folder_id'>): string {
  const params = new URLSearchParams({ asset: asset.id });
  if (asset.folder_id) params.set('folder', asset.folder_id);
  return `/admin/media?${params}`;
}

function fieldLabel(field: string): string {
  const base = field.replace(/_poster$/, '');
  const label = m.projectPanel.fields[base] ?? base;
  return field.endsWith('_poster') ? m.projectPanel.poster(label) : label;
}

/** A project's usage rows grouped by field (cover, hero, page blocks, then posters), in page order. */
export function groupProjectUsage(
  usage: MediaUsage[],
  assets: Pick<MediaAsset, 'id' | 'name' | 'folder_id'>[],
): ProjectMediaGroup[] {
  const byId = new Map(assets.map((a) => [a.id, a]));
  const rank = (field: string) => ORDER.indexOf(field.replace(/_poster$/, '')) * 2 + (field.endsWith('_poster') ? 1 : 0);
  const groups = new Map<string, ProjectMediaGroup>();
  for (const u of [...usage].sort((a, b) => a.position - b.position)) {
    const asset = byId.get(u.asset_id);
    if (!asset) continue;
    let group = groups.get(u.field);
    if (!group) {
      group = { field: u.field, label: fieldLabel(u.field), items: [] };
      groups.set(u.field, group);
    }
    group.items.push({ key: `${u.row_id}:${u.field}`, assetId: asset.id, name: asset.name, href: libraryHref(asset) });
  }
  return [...groups.values()].sort((a, b) => rank(a.field) - rank(b.field));
}
