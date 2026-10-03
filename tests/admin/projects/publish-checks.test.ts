import { describe, expect, it } from 'vitest';

import {
  publishCheckFailures,
  type PublishCheckInput,
} from '../../../src/admin/projects/publish-checks';
import type {
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectRow,
  ProjectSectionRow,
} from '../../../src/content/schema';

const baseProject = (overrides: Partial<ProjectRow> = {}): ProjectRow => ({
  id: 'p1',
  slug: 'sample',
  title: 'Sample',
  headline: { en: 'Headline' },
  category_id: 'c1',
  engine: 'Unity',
  started_on: '2021-06-01',
  ended_on: null,
  team_size: null,
  team_note: { en: '' },
  role: { en: '' },
  summary: { en: '' },
  outcome: { en: '' },
  highlights: [],
  tech: [],
  links: { store: null, site: null, source: null, video: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: false,
  published: false,
  sort: 1,
  ...overrides,
});

const media = (overrides: Partial<ProjectMediaRow>): ProjectMediaRow => ({
  id: 'm1',
  project_id: 'p1',
  slot: 'block',
  block_id: 'b1',
  kind: 'image',
  path: '/media/x.png',
  url: null,
  poster_path: null,
  playback: null,
  alt: { en: 'Description' },
  caption: null,
  width: 100,
  height: 100,
  speed: 'auto',
  sort: 0,
  ...overrides,
});

const section = (overrides: Partial<ProjectSectionRow> = {}): ProjectSectionRow => ({
  id: 's1',
  project_id: 'p1',
  slug: 'overview',
  title: { en: 'Overview' },
  sort: 0,
  ...overrides,
});

const block = (overrides: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: 'b1',
  section_id: 's1',
  kind: 'media',
  heading: null,
  body: null,
  items: [],
  width: 'full',
  arrangement: null,
  motion: null,
  sort: 0,
  ...overrides,
});

const input = (overrides: Partial<PublishCheckInput> = {}): PublishCheckInput => ({
  project: baseProject(),
  sections: [section()],
  blocks: [block()],
  media: [],
  ...overrides,
});

describe('publishCheckFailures', () => {
  it('returns no failures when every rule passes', () => {
    expect(
      publishCheckFailures(
        input({
          media: [
            media({ id: 'cover', slot: 'cover', block_id: null, kind: 'image' }),
            media({
              id: 'clip',
              kind: 'video',
              playback: 'loop',
              poster_path: '/posters/x.jpg',
            }),
          ],
        }),
      ),
    ).toEqual([]);
  });

  it('allows a missing cover (D46)', () => {
    expect(publishCheckFailures(input({ media: [] }))).toEqual([]);
    expect(
      publishCheckFailures(
        input({
          media: [
            media({
              id: 'cover',
              slot: 'cover',
              block_id: null,
              path: null,
              alt: null,
            }),
          ],
        }),
      ),
    ).toEqual([]);
  });

  it('flags media without an English text alternative', () => {
    const failures = publishCheckFailures(
      input({
        media: [
          media({ id: 'hero', slot: 'hero', block_id: null, alt: null }),
          media({ id: 'shot', alt: { en: '  ' } }),
        ],
      }),
    );
    expect(failures).toEqual([
      { code: 'media_alt_en', place: { tab: 'page', mediaId: 'hero' } },
      { code: 'media_alt_en', place: { tab: 'page', mediaId: 'shot' } },
    ]);
  });

  it('flags video and animation rows without a poster', () => {
    const failures = publishCheckFailures(
      input({
        media: [
          media({ id: 'v1', kind: 'video', poster_path: null }),
          media({ id: 'a1', kind: 'animation', poster_path: '' }),
          media({ id: 'img', kind: 'image', poster_path: null }),
        ],
      }),
    );
    expect(failures).toEqual([
      { code: 'media_poster', place: { tab: 'page', mediaId: 'v1' } },
      { code: 'media_poster', place: { tab: 'page', mediaId: 'a1' } },
    ]);
  });

  it('maps cover media failures to the card tab', () => {
    const failures = publishCheckFailures(
      input({
        media: [
          media({
            id: 'cover',
            slot: 'cover',
            block_id: null,
            path: '/cover.png',
            alt: null,
          }),
        ],
      }),
    );
    expect(failures[0]?.place).toEqual({ tab: 'card', mediaId: 'cover' });
  });

  it('rejects more than four highlights', () => {
    const highlights = Array.from({ length: 5 }, (_, i) => ({
      title: { en: `H${i}` },
      text: { en: '' },
    }));
    const failures = publishCheckFailures(
      input({ project: baseProject({ highlights }) }),
    );
    expect(failures).toEqual([{ code: 'highlights_count', place: { tab: 'card' } }]);
  });

  it('flags sections with no blocks', () => {
    const failures = publishCheckFailures(
      input({
        sections: [section({ id: 's-empty' }), section({ id: 's2', sort: 1 })],
        blocks: [block({ section_id: 's2' })],
      }),
    );
    expect(failures).toEqual([
      { code: 'section_empty', place: { tab: 'page', sectionId: 's-empty' } },
    ]);
  });

  it('does not block on empty optional English copy', () => {
    expect(
      publishCheckFailures(
        input({
          project: baseProject({
            role: { en: '' },
            summary: { en: '' },
            outcome: { en: '' },
            headline: { en: 'Only headline' },
          }),
        }),
      ),
    ).toEqual([]);
  });
});