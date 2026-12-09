import { describe, expect, it } from 'vitest';

import { galleryInitialItems } from '../../../src/admin/sections/gallery-initial-items';
import { galleryWithFiles } from '../../../src/admin/sections/gallery-with-files';

const file = (id: string, mime = 'image/png') => ({ id, name: id, url: `https://x/${id}`, mime, width: 2, height: 1 });

describe('galleryWithFiles', () => {
  it('fills the two empty drafts first, then appends with the next sort', () => {
    const items = galleryWithFiles(galleryInitialItems([], 'p1', 'b1'), [file('a'), file('b'), file('c')], 'p1', 'b1');
    expect(items.map((i) => [i.row.path, i.row.sort, i.row.block_id])).toEqual([
      ['https://x/a', 1, 'b1'],
      ['https://x/b', 2, 'b1'],
      ['https://x/c', 3, 'b1'],
    ]);
  });

  it('keeps filled items and skips files a gallery cannot show', () => {
    const start = galleryWithFiles(galleryInitialItems([], 'p1', 'b1'), [file('a')], 'p1', 'b1');
    const items = galleryWithFiles(start, [file('pdf', 'application/pdf'), file('d')], 'p1', 'b1');
    expect(items.map((i) => i.row.path)).toEqual(['https://x/a', 'https://x/d']);
  });
});
