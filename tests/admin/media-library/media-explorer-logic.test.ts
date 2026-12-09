import { describe, expect, it } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex, folderPath, rowsIn } from '../../../src/admin/media-library/explorer/media-index';
import { formatBytes } from '../../../src/admin/media-library/explorer/media-format';
import { explorerKeyAction } from '../../../src/admin/media-library/explorer/media-keys';
import { selectWithPointer } from '../../../src/admin/media-library/explorer/media-selection';
import { sortRows } from '../../../src/admin/media-library/explorer/media-sort';

const T0 = '2026-01-01T00:00:00.000Z';

function folder(id: string, parent: string | null, name = id, patch: Partial<MediaFolder> = {}): MediaFolder {
  return { id, parent_id: parent, name, created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, ...patch };
}

function asset(id: string, folderId: string | null, size: number, updated = T0, patch: Partial<MediaAsset> = {}): MediaAsset {
  return {
    id,
    folder_id: folderId,
    name: `${id}.png`,
    storage_path: `portfolio/${id}.png`,
    mime_type: 'image/png',
    size_bytes: size,
    width: null,
    height: null,
    checksum_sha256: null,
    thumbnail_path: null,
    current_version: 1,
    status: 'ready',
    created_at: T0,
    updated_at: updated,
    deleted_at: null,
    purge_after: null,
    trash_root: null,
    ...patch,
  };
}

const folders = [folder('v4', null), folder('betakuma', 'v4'), folder('old', null, 'old', { deleted_at: T0 })];
const assets = [
  asset('cover', 'betakuma', 100, '2026-03-01T00:00:00.000Z'),
  asset('logo', 'v4', 50),
  asset('top', null, 7),
  asset('half', null, 1, T0, { status: 'pending' }),
  asset('gone', null, 1, T0, { deleted_at: T0 }),
];
const index = buildMediaIndex(folders, assets, [{ asset_id: 'cover' }, { asset_id: 'cover' }]);

describe('buildMediaIndex', () => {
  it('totals size, files and the latest change of everything under a folder', () => {
    expect(index.stats.get('v4')).toEqual({ size: 150, items: 2, modified: '2026-03-01T00:00:00.000Z' });
  });

  it('leaves out trashed folders, trashed files and unfinished uploads', () => {
    expect(rowsIn(index, null).map((r) => r.id)).toEqual(['v4', 'top']);
  });

  it('counts usage per file', () => {
    expect(rowsIn(index, 'betakuma')[0].usedIn).toBe(2);
  });

  it('walks the path from the top', () => {
    expect(folderPath(index, 'betakuma').map((f) => f.name)).toEqual(['v4', 'betakuma']);
  });
});

describe('sortRows', () => {
  it('keeps folders first whatever the sort', () => {
    const rows = rowsIn(index, null);
    expect(sortRows(rows, { columnId: 'size', direction: 'asc' }).map((r) => r.id)).toEqual(['v4', 'top']);
    expect(sortRows(rows, { columnId: 'name', direction: 'desc' }).map((r) => r.id)).toEqual(['v4', 'top']);
  });

  it('orders names naturally', () => {
    const index2 = buildMediaIndex([], [asset('store-10', null, 1), asset('store-2', null, 1)], []);
    expect(sortRows(rowsIn(index2, null), null).map((r) => r.id)).toEqual(['store-2', 'store-10']);
  });
});

describe('selectWithPointer', () => {
  const order = ['a', 'b', 'c', 'd'];
  const none = { ids: new Set<string>(), anchor: null };

  it('picks one on a plain click and extends with Shift', () => {
    const one = selectWithPointer(none, order, 'b', { shift: false, toggle: false });
    const range = selectWithPointer(one, order, 'd', { shift: true, toggle: false });
    expect([...range.ids]).toEqual(['b', 'c', 'd']);
  });

  it('toggles with Cmd or Ctrl', () => {
    const one = selectWithPointer(none, order, 'a', { shift: false, toggle: false });
    const two = selectWithPointer(one, order, 'c', { shift: false, toggle: true });
    expect([...two.ids].sort()).toEqual(['a', 'c']);
    expect([...selectWithPointer(two, order, 'a', { shift: false, toggle: true }).ids]).toEqual(['c']);
  });
});

describe('formatBytes', () => {
  it('reads like a file manager', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(35_857_068)).toBe('34 MB');
  });
});

describe('explorerKeyAction', () => {
  const key = (k: string, mods: Partial<{ altKey: boolean; metaKey: boolean; ctrlKey: boolean }> = {}) => ({
    key: k,
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    ...mods,
  });

  it('maps the file-manager keys', () => {
    expect(explorerKeyAction(key('Enter'))).toBe('open');
    expect(explorerKeyAction(key('F2'))).toBe('rename');
    expect(explorerKeyAction(key(' '))).toBe('preview');
    expect(explorerKeyAction(key('Backspace'))).toBe('up');
    expect(explorerKeyAction(key('ArrowUp', { altKey: true }))).toBe('up');
    expect(explorerKeyAction(key('ArrowUp'))).toBe('previous');
    expect(explorerKeyAction(key('a', { metaKey: true }))).toBe('select-all');
    expect(explorerKeyAction(key('a', { ctrlKey: true }))).toBe('select-all');
    expect(explorerKeyAction(key('a'))).toBeNull();
  });
});
