import { describe, expect, it } from 'vitest';

import type { ProjectBlockRow, ProjectMediaRow } from '../../../src/content/schema';
import { blockMediaThumbSrcs } from '../../../src/admin/sections/block-media-thumb-srcs';
import { blockSummary } from '../../../src/admin/sections/block-summary';
import { galleryInitialItems } from '../../../src/admin/sections/gallery-initial-items';

function block(patch: Partial<ProjectBlockRow>): ProjectBlockRow {
  return {
    id: 'b1',
    section_id: 's1',
    kind: 'text',
    heading: null,
    body: null,
    items: [],
    width: null,
    arrangement: null,
    motion: null,
    sort: 1,
    ...patch,
  };
}

function media(id: string, sort: number): ProjectMediaRow {
  return {
    id,
    project_id: 'p1',
    slot: 'block',
    block_id: 'b1',
    kind: 'image',
    path: `https://x.supabase.co/storage/v1/object/public/media/portfolio/v4/p1/${id}.png`,
    url: null,
    poster_path: null,
    playback: null,
    alt: { en: id },
    caption: null,
    width: null,
    height: null,
    speed: 'auto',
    sort,
  } as ProjectMediaRow;
}

describe('blockSummary', () => {
  it('shows the start of a text block body instead of "0 rows"', () => {
    expect(blockSummary(block({ body: { en: 'Built the rhythm engine.' } }), [])).toBe(
      'Built the rhythm engine.',
    );
  });

  it('counts the saved media of a gallery block', () => {
    const rows = [media('m1', 1), media('m2', 2), media('m3', 3)];
    expect(blockSummary(block({ kind: 'gallery' }), rows)).toBe('3 images');
  });

  it('counts one media item in the singular', () => {
    expect(blockSummary(block({ kind: 'media' }), [media('m1', 1)])).toBe('1 image');
  });

  it('ignores media that belongs to another block', () => {
    const other = { ...media('m9', 1), block_id: 'b2' };
    expect(blockSummary(block({ kind: 'gallery' }), [other])).toBe('Empty block');
  });

  it('counts card and stat rows', () => {
    const items = [{ figure: '1M', caption: { en: '' } }, { figure: '4.8', caption: { en: '' } }];
    expect(blockSummary(block({ kind: 'stats', items }), [])).toBe('2 rows');
  });

  it('says empty when nothing is set', () => {
    expect(blockSummary(block({}), [])).toBe('Empty block');
  });
});

describe('blockMediaThumbSrcs', () => {
  it('returns up to three paths in sort order for the closed summary', () => {
    const rows = [media('m3', 3), media('m1', 1), media('m2', 2), media('m4', 4)];
    expect(blockMediaThumbSrcs(rows, 'b1')).toEqual([
      rows.find((r) => r.id === 'm1')!.path,
      rows.find((r) => r.id === 'm2')!.path,
      rows.find((r) => r.id === 'm3')!.path,
    ]);
  });

  it('prefers a poster and skips other blocks', () => {
    const withPoster = { ...media('m1', 1), poster_path: 'https://x/poster.webp' };
    const other = { ...media('m2', 2), block_id: 'b2' };
    expect(blockMediaThumbSrcs([withPoster, other], 'b1')).toEqual(['https://x/poster.webp']);
  });
});

describe('galleryInitialItems', () => {
  it('keeps a single saved image instead of replacing it with drafts', () => {
    const items = galleryInitialItems([media('m1', 1)], 'p1', 'b1');
    expect(items.map((i) => i.saved?.id ?? null)).toEqual(['m1', null]);
    expect(items[1].row.sort).toBe(2);
  });

  it('binds every saved image when there are two or more', () => {
    const items = galleryInitialItems([media('m1', 1), media('m2', 2)], 'p1', 'b1');
    expect(items.map((i) => i.key)).toEqual(['m1', 'm2']);
  });

  it('starts an empty gallery with two drafts', () => {
    const items = galleryInitialItems([], 'p1', 'b1');
    expect(items.map((i) => i.saved)).toEqual([null, null]);
  });
});
