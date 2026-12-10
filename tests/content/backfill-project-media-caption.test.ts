import { describe, expect, it } from 'vitest';

import { backfillProjectMediaCaption } from '../../src/content/backfill-project-media-caption';
import type { ProjectMediaRow } from '../../src/content/schema';

function row(patch: Partial<ProjectMediaRow>): ProjectMediaRow {
  return {
    id: 'm1',
    project_id: 'p1',
    slot: 'block',
    block_id: 'b1',
    kind: 'image',
    path: 'https://example.com/a.png',
    url: null,
    poster_path: null,
    playback: null,
    alt: { en: 'Alt line', vi: 'Dòng alt' },
    caption: null,
    width: null,
    height: null,
    speed: 'auto',
    sort: 1,
    ...patch,
  };
}

describe('backfillProjectMediaCaption', () => {
  it('copies alt into caption when English caption is empty on a block row', () => {
    expect(backfillProjectMediaCaption(row({}))).toEqual(
      row({ caption: { en: 'Alt line', vi: 'Dòng alt' } }),
    );
  });

  it('leaves a filled caption alone', () => {
    const filled = row({ caption: { en: 'Caption line' } });
    expect(backfillProjectMediaCaption(filled)).toBe(filled);
  });

  it('skips cover and hero slots', () => {
    const cover = row({ slot: 'cover', block_id: null });
    expect(backfillProjectMediaCaption(cover)).toBe(cover);
  });

  it('skips rows with no English alt', () => {
    const empty = row({ alt: { en: '  ' }, caption: null });
    expect(backfillProjectMediaCaption(empty)).toBe(empty);
  });
});
