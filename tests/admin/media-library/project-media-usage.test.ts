import { describe, expect, it } from 'vitest';

import type { MediaUsage } from '../../../src/admin/media-library/data/media-types';
import { groupProjectUsage, libraryHref } from '../../../src/admin/media-library/usage/project-media-usage';

const use = (asset_id: string, field: string, position: number, row_id = `r-${asset_id}-${field}`): MediaUsage => ({
  asset_id,
  entity_type: 'project',
  entity_id: 'p1',
  field,
  block_id: null,
  row_id,
  position,
});

describe('groupProjectUsage', () => {
  const assets = [
    { id: 'a', name: 'cover.png', folder_id: 'f1' },
    { id: 'b', name: 'shot-2.png', folder_id: null },
    { id: 'c', name: 'shot-1.png', folder_id: 'f1' },
  ];

  it('groups by field in editor order, items in page order, posters after their field', () => {
    const groups = groupProjectUsage(
      [use('b', 'block', 2), use('a', 'cover_poster', 0), use('c', 'block', 1), use('a', 'cover', 0), use('gone', 'hero', 0)],
      assets,
    );
    expect(groups.map((g) => [g.label, g.items.map((i) => i.name)])).toEqual([
      ['Cover', ['cover.png']],
      ['Cover poster', ['cover.png']],
      ['Page blocks', ['shot-1.png', 'shot-2.png']],
    ]);
  });

  it('links into the asset folder with the asset selected', () => {
    expect(libraryHref({ id: 'a', folder_id: 'f1' })).toBe('/admin/media?asset=a&folder=f1');
    expect(libraryHref({ id: 'b', folder_id: null })).toBe('/admin/media?asset=b');
  });
});
