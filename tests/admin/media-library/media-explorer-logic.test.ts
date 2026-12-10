import { describe, expect, it } from 'vitest';

import type { MediaAsset, MediaFolder } from '../../../src/admin/media-library/data/media-types';
import { buildMediaIndex, folderPath, rowsIn } from '../../../src/admin/media-library/explorer/media-index';
import { formatBytes } from '../../../src/admin/media-library/explorer/media-format';
import { explorerKeyAction } from '../../../src/admin/media-library/explorer/media-keys';
import { selectWithPointer } from '../../../src/admin/media-library/explorer/media-selection';
import { sortRows } from '../../../src/admin/media-library/explorer/media-sort';
import { pickerAssets } from '../../../src/admin/media-library/picker/picker-assets';
import {
  canDropInto,
  selectionOf,
  targetIds,
  trashRows,
  undoGroups,
} from '../../../src/admin/media-library/explorer/media-targets';

const T0 = '2026-01-01T00:00:00.000Z';

function folder(id: string, parent: string | null, name = id, patch: Partial<MediaFolder> = {}): MediaFolder {
  return { id, parent_id: parent, name, created_at: T0, updated_at: T0, deleted_at: null, purge_after: null, trash_root: null, starred_at: null, ...patch };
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
    trash_root: null, starred_at: null,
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

  it('maps the single-letter shortcuts only without a modifier', () => {
    expect(['c', 'x', 'V', 'd', 's'].map((k) => explorerKeyAction(key(k)))).toEqual(['copy', 'cut', 'paste', 'duplicate', 'star']);
    expect(explorerKeyAction(key('d', { metaKey: true }))).toBeNull();
    expect(explorerKeyAction(key('s', { altKey: true }))).toBeNull();
  });
});

describe('explorerKeyAction: clipboard and trash', () => {
  const key = (k: string, mods: Partial<{ metaKey: boolean; ctrlKey: boolean }> = {}) => ({
    key: k,
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    ...mods,
  });

  it('maps cut, copy, paste and trash without stealing Backspace', () => {
    expect(explorerKeyAction(key('x', { metaKey: true }))).toBe('cut');
    expect(explorerKeyAction(key('c', { ctrlKey: true }))).toBe('copy');
    expect(explorerKeyAction(key('v', { metaKey: true }))).toBe('paste');
    expect(explorerKeyAction(key('Delete'))).toBe('trash');
    expect(explorerKeyAction(key('Backspace', { metaKey: true }))).toBe('trash');
    expect(explorerKeyAction(key('Backspace'))).toBe('up');
  });
});

describe('move and trash targets', () => {
  const index = buildMediaIndex(
    [folder('a', null), folder('b', 'a'), folder('c', 'b'), folder('d', null)],
    [asset('x', 'a', 1)],
    [],
  );

  it('acts on the selection only when the row is part of it', () => {
    const row = rowsIn(index, 'a').find((r) => r.id === 'x')!;
    expect(targetIds(row, new Set(['x', 'b'])).sort()).toEqual(['b', 'x']);
    expect(targetIds(row, new Set(['b']))).toEqual(['x']);
    expect(selectionOf(['b', 'x'], index)).toEqual({ folderIds: ['b'], assetIds: ['x'] });
  });

  it('refuses a folder inside itself and a move to where items already are', () => {
    expect(canDropInto(index, ['b'], 'c', 'a')).toBe(false);
    expect(canDropInto(index, ['b'], 'b', 'a')).toBe(false);
    expect(canDropInto(index, ['b'], 'a', 'a')).toBe(false);
    expect(canDropInto(index, ['b'], 'a', 'a', true)).toBe(true);
    expect(canDropInto(index, ['b'], 'd', 'a')).toBe(true);
    expect(canDropInto(index, ['b'], null, 'a')).toBe(true);
  });

  it('undoes a move with one call per source folder', () => {
    expect(
      undoGroups([
        { type: 'asset', id: 'x', from: 'a', name: 'x' },
        { type: 'folder', id: 'b', from: 'a', name: 'b' },
        { type: 'asset', id: 'y', from: null, name: 'y' },
      ]),
    ).toEqual([
      { targetId: 'a', selection: { folderIds: ['b'], assetIds: ['x'] } },
      { targetId: null, selection: { folderIds: [], assetIds: ['y'] } },
    ]);
  });

  it('lists each trashed root once, with what went with it and where it restores to', () => {
    const now = Date.parse('2026-12-09T00:00:00Z');
    const gone = { deleted_at: '2026-12-08T00:00:00Z', purge_after: '2026-12-20T12:00:00Z' };
    const rows = trashRows(
      index,
      [folder('t', 'd', 't', { ...gone, trash_root: 't' }), folder('t2', 't', 't2', { ...gone, trash_root: 't' })],
      [
        asset('in', 't2', 5, T0, { ...gone, trash_root: 't' }),
        asset('solo', 'zzz', 7, T0, { ...gone, deleted_at: '2026-12-08T10:00:00Z', trash_root: 'solo' }),
      ],
      now,
    );
    expect(rows.map((r) => [r.id, r.items, r.size, r.restoreTo, r.daysLeft])).toEqual([
      ['solo', 1, 7, null, 12],
      ['t', 1, 5, 'd', 12],
    ]);
  });
});

describe('pickerAssets', () => {
  const index = buildMediaIndex(
    [folder('p', null)],
    [
      asset('b', 'p', 1, '2026-01-02T00:00:00.000Z', { name: 'b10.png' }),
      asset('a', 'p', 1, '2026-01-03T00:00:00.000Z', { name: 'b2.png' }),
      asset('v', 'p', 1, '2026-01-01T00:00:00.000Z', { name: 'clip.mp4', mime_type: 'video/mp4' }),
      asset('d', null, 1, T0, { name: 'cv.pdf', mime_type: 'application/pdf' }),
      asset('r', null, 1, T0, { name: 'root.png' }),
    ],
    [],
  );
  const view = { folderId: 'p', query: '', type: 'all' as const, accept: 'media' as const, recent: false };
  const names = (list: { name: string }[]) => list.map((a) => a.name);

  it('lists a folder in natural order and leaves out what the field cannot take', () => {
    expect(names(pickerAssets(index, view))).toEqual(['b2.png', 'b10.png', 'clip.mp4']);
    expect(names(pickerAssets(index, { ...view, accept: 'image' }))).toEqual(['b2.png', 'b10.png']);
    expect(names(pickerAssets(index, { ...view, type: 'video' }))).toEqual(['clip.mp4']);
    expect(names(pickerAssets(index, { ...view, folderId: null }))).toEqual(['root.png']);
  });

  it('searches every folder and lists recent files newest first', () => {
    expect(names(pickerAssets(index, { ...view, folderId: null, query: 'B1' }))).toEqual(['b10.png']);
    expect(names(pickerAssets(index, { ...view, recent: true }))).toEqual(['b2.png', 'b10.png', 'clip.mp4', 'root.png']);
  });
});
