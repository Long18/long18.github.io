import { describe, expect, it } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex } from '../../../src/admin/media-library/explorer/media-index';
import {
  duplicateGroups,
  fileType,
  storageSplit,
  unusedAssets,
} from '../../../src/admin/media-library/health/media-health';

const T0 = '2026-01-01T00:00:00.000Z';
const folder = (id: string, parent: string | null): MediaFolder => ({
  id, parent_id: parent, name: id.toUpperCase(), created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, starred_at: null,
});
const asset = (id: string, folderId: string | null, size: number, patch: Partial<MediaAsset> = {}): MediaAsset => ({
  id, folder_id: folderId, name: `${id}.png`, storage_path: `portfolio/${id}.png`, mime_type: 'image/png', size_bytes: size,
  width: null, height: null, checksum_sha256: null, thumbnail_path: null, current_version: 1, status: 'ready',
  created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, starred_at: null, ...patch,
});

const index = buildMediaIndex(
  [folder('v4', null), folder('slug', 'v4'), folder('games', null)],
  [
    asset('old', 'slug', 300, { checksum_sha256: 'x', created_at: '2025-01-01T00:00:00.000Z' }),
    asset('used', 'slug', 300, { checksum_sha256: 'x', created_at: '2026-06-01T00:00:00.000Z' }),
    asset('copy', null, 300, { checksum_sha256: 'x', created_at: '2026-07-01T00:00:00.000Z' }),
    asset('clip', 'games', 1000, { mime_type: 'video/mp4', checksum_sha256: 'y' }),
    asset('pdf', null, 50, { mime_type: 'application/pdf', checksum_sha256: 'z' }),
    asset('small', null, 50, { checksum_sha256: 's' }),
    asset('small2', null, 50, { checksum_sha256: 's' }),
    asset('gone', null, 999, { checksum_sha256: 'x', deleted_at: T0 }),
  ],
  [{ asset_id: 'used' }, { asset_id: 'clip' }],
);

describe('media health', () => {
  it('lists unused live files, biggest first', () => {
    expect(unusedAssets(index).map((a) => a.id)).toEqual(['copy', 'old', 'pdf', 'small', 'small2']);
  });

  it('groups same bytes, keeps the most used then the oldest, and puts the biggest waste first', () => {
    const groups = duplicateGroups(index);
    expect(groups.map((g) => [g.keep.id, g.others.map((a) => a.id), g.wasted])).toEqual([
      ['used', ['old', 'copy'], 600],
      ['small', ['small2'], 50],
    ]);
  });

  it('splits bytes by top folder and type, and counts what lies outside the library', () => {
    const labels = { image: 'Images', video: 'Videos', document: 'Documents', other: 'Other' };
    const split = storageSplit(index, 3000, 'Top level', labels);
    expect(split.byFolder.map((s) => [s.label, s.bytes])).toEqual([
      ['GAMES', 1000],
      ['V4', 600],
      ['Top level', 450],
    ]);
    expect(split.byType.map((s) => [s.key, s.bytes])).toEqual([
      ['image', 1000],
      ['video', 1000],
      ['document', 50],
    ]);
    expect([split.library, split.outside]).toEqual([2050, 950]);
    expect(storageSplit(index, 10, 'Top level', labels).outside).toBe(0);
  });

  it('names file types from the MIME type', () => {
    expect([fileType('image/webp'), fileType('video/webm'), fileType('application/pdf'), fileType(null)]).toEqual([
      'image', 'video', 'document', 'other',
    ]);
  });
});
