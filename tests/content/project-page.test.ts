import { describe, expect, it } from 'vitest';

import {
  projectBlockRowSchema,
  projectMediaRowSchema,
  projectSectionRowSchema,
} from '../../src/content/schema';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';

describe('project page schemas', () => {
  it('parses a stats block items row from seed shape', () => {
    const row = projectBlockRowSchema.parse({
      id: 'blk-stats',
      section_id: 'sec-1',
      kind: 'stats',
      heading: null,
      body: null,
      items: [
        {
          figure: '250K+',
          caption: { en: 'Downloads', vi: 'Lượt tải' },
        },
      ],
      width: null,
      arrangement: null,
      motion: null,
      sort: 1,
    });
    expect(row.items[0]).toMatchObject({ figure: '250K+' });
  });

  it('rejects embed media without url', () => {
    expect(() =>
      projectMediaRowSchema.parse({
        id: 'med-bad',
        project_id: 'proj-1',
        slot: 'block',
        block_id: 'blk-1',
        kind: 'embed',
        path: null,
        url: null,
        poster_path: null,
        playback: null,
        alt: { en: 'Walkthrough' },
        caption: null,
        width: null,
        height: null,
        speed: 'still',
        sort: 1,
      }),
    ).toThrow();
  });

  it('parses project_section rows', () => {
    const row = projectSectionRowSchema.parse({
      id: 'sec-1',
      project_id: 'proj-live',
      slug: 'overview',
      title: { en: 'Overview' },
      sort: 1,
    });
    expect(row.slug).toBe('overview');
  });
});

describe('buildSnapshot project grouping', () => {
  it('attaches sections to published projects', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    const live = snapshot.projects.find((p) => p.id === 'proj-live');
    expect(live?.sections).toHaveLength(1);
    expect(live?.sections[0]?.slug).toBe('overview');
    expect(live?.sections[0]?.blocks[0]?.kind).toBe('text');
    expect(live?.sections[0]?.title).toBe('English copy');
  });

  it('omits sections for unpublished projects', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    expect(snapshot.projects).toHaveLength(1);
  });
});