import { unzipSync, strFromU8 } from 'fflate';
import { describe, expect, it, vi } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex } from '../../../src/admin/media-library/explorer/media-index';
import { buildZip, zipEntries } from '../../../src/admin/media-library/download/media-zip';

const T0 = '2026-01-01T00:00:00.000Z';
const folder = (id: string, parent: string | null): MediaFolder => ({
  id, parent_id: parent, name: id, created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null,
  starred_at: null,
});
const asset = (id: string, folderId: string | null, name: string): MediaAsset => ({
  id, folder_id: folderId, name, storage_path: `k/${id}`, mime_type: 'image/png', size_bytes: 3, width: null,
  height: null, checksum_sha256: null, thumbnail_path: null, current_version: 1, status: 'ready', created_at: T0,
  updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, starred_at: null,
});

const index = buildMediaIndex(
  [folder('Shots', null), folder('Day 2', 'Shots')],
  [asset('a', 'Shots', 'a.png'), asset('b', 'Day 2', 'b.png'), asset('c', null, 'a.png'), asset('d', null, 'README')],
  [],
);

describe('zip download', () => {
  it('walks folders to the bottom and keeps names apart', () => {
    const entries = zipEntries(index, { folderIds: ['Shots'], assetIds: ['c', 'd', 'gone'] });
    expect(entries.map((e) => e.path)).toEqual(['Shots/a.png', 'Shots/Day 2/b.png', 'a.png', 'README']);
    const twice = zipEntries(buildMediaIndex([], [asset('x', null, 'a.png'), asset('y', null, 'a.png')], []), {
      folderIds: [],
      assetIds: ['x', 'y'],
    });
    expect(twice.map((e) => e.path)).toEqual(['a.png', 'a (2).png']);
  });

  it('puts a file once when it is chosen and also sits in a chosen folder', () => {
    expect(zipEntries(index, { folderIds: ['Shots'], assetIds: ['b'] }).map((e) => e.path)).toEqual(['Shots/a.png', 'Shots/Day 2/b.png']);
  });

  it('never writes a path that climbs out of the zip', () => {
    const dots = buildMediaIndex([folder('..', null)], [asset('e', '..', 'e.png')], []);
    expect(zipEntries(dots, { folderIds: ['..'], assetIds: [] }).map((e) => e.path)).toEqual(['_/e.png']);
  });

  it('streams each file into a zip that opens with the same bytes', async () => {
    const fetchFile = vi.fn(async (key: string) => new Response(`body of ${key}`));
    const progress = vi.fn();
    const blob = await buildZip(zipEntries(index, { folderIds: ['Shots'], assetIds: [] }), fetchFile, progress);
    const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
    expect(Object.keys(files)).toEqual(['Shots/a.png', 'Shots/Day 2/b.png']);
    expect(strFromU8(files['Shots/Day 2/b.png']!)).toBe('body of k/b');
    expect(progress).toHaveBeenLastCalledWith(2);
  });

  it('fails when a file cannot be fetched', async () => {
    const fetchFile = async () => new Response('nope', { status: 404 });
    await expect(buildZip(zipEntries(index, { folderIds: [], assetIds: ['c'] }), fetchFile)).rejects.toThrow('404');
  });
});
