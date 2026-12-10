import { describe, expect, it } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex } from '../../../src/admin/media-library/explorer/media-index';
import {
  NO_FILTERS,
  filtersActive,
  filtersFrom,
  recentRows,
  searchRows,
  starredRows,
  withFilters,
} from '../../../src/admin/media-library/explorer/media-search';

const T0 = '2026-01-01T00:00:00.000Z';
const folder = (id: string, name: string, patch: Partial<MediaFolder> = {}): MediaFolder => ({
  id, parent_id: null, name, created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null,
  starred_at: null, ...patch,
});
const asset = (id: string, patch: Partial<MediaAsset> = {}): MediaAsset => ({
  id, folder_id: 'shots', name: `${id}.png`, storage_path: `k/${id}`, mime_type: 'image/png', size_bytes: 1, width: null,
  height: null, checksum_sha256: null, thumbnail_path: null, current_version: 1, status: 'ready', created_at: T0,
  updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, starred_at: null, ...patch,
});

const index = buildMediaIndex(
  [folder('shots', 'Hero shots', { starred_at: '2026-03-01T00:00:00.000Z' })],
  [
    asset('hero-a', { updated_at: '2026-02-10T08:00:00.000Z', starred_at: '2026-04-01T00:00:00.000Z' }),
    asset('hero-b', { folder_id: null, updated_at: '2026-02-20T08:00:00.000Z' }),
    asset('clip', { mime_type: 'video/mp4', updated_at: '2026-02-15T08:00:00.000Z' }),
    asset('old', { deleted_at: T0, starred_at: T0 }),
  ],
  [{ asset_id: 'hero-a' }],
  [{ asset_id: 'clip', name: 'Trailer' }],
);
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);

describe('media search', () => {
  it('reads filters from the URL, ignoring values it does not know, and writes back only what is set', () => {
    const f = filtersFrom(new URLSearchParams('q=hero&type=video&used=maybe&from=2026-02-01&to=bad&folder=x'));
    expect(f).toEqual({ ...NO_FILTERS, q: 'hero', type: 'video', from: '2026-02-01' });
    expect(filtersActive(NO_FILTERS)).toBe(false);
    expect(withFilters(new URLSearchParams('folder=x&q=old'), { ...NO_FILTERS, tag: 'Trailer' }).toString()).toBe(
      'folder=x&tag=Trailer',
    );
    expect(withFilters(new URLSearchParams('place=trash'), { ...NO_FILTERS, q: 'logo' }).toString()).toBe('q=logo');
  });

  it('finds folders and files by name everywhere, and files by tag text', () => {
    expect(ids(searchRows(index, { ...NO_FILTERS, q: 'HERO' }))).toEqual(['shots', 'hero-a', 'hero-b']);
    expect(ids(searchRows(index, { ...NO_FILTERS, q: 'trail' }))).toEqual(['clip']);
  });

  it('narrows by type, tag, use and modified date, without folders', () => {
    expect(ids(searchRows(index, { ...NO_FILTERS, type: 'video' }))).toEqual(['clip']);
    expect(ids(searchRows(index, { ...NO_FILTERS, tag: 'trailer' }))).toEqual(['clip']);
    expect(ids(searchRows(index, { ...NO_FILTERS, q: 'hero', used: 'unused' }))).toEqual(['hero-b']);
    expect(ids(searchRows(index, { ...NO_FILTERS, from: '2026-02-15', to: '2026-02-15' }))).toEqual(['clip']);
  });

  it('lists starred items newest star first and recent files newest change first, leaving out the Trash', () => {
    expect(ids(starredRows(index))).toEqual(['hero-a', 'shots']);
    expect(ids(recentRows(index, 2))).toEqual(['hero-b', 'clip']);
  });
});
