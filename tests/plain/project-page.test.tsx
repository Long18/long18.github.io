import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import type { RawContentRows } from '../../src/content/snapshot/snapshot-types';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { buildFactEntries } from '../../src/plain/project/project-facts';
import { ProjectBackLink } from '../../src/plain/project/project-back-link';
import { ProjectFactsPanel } from '../../src/plain/project/project-facts-panel';
import { ProjectBlock } from '../../src/plain/project/blocks/project-block';
import { ProjectPage } from '../../src/plain/project-page';
import { createFigureCounter } from '../../src/plain/project/project-figure-counter';
import { worksIndexHref } from '../../src/plain/works/works-query';

const i18nPair = { en: 'English', vi: 'Tiếng Việt' };

function pageFixtureRows(overrides: Partial<RawContentRows> = {}): RawContentRows {
  return {
    ...snapshotFixture,
    project: [
      {
        id: 'proj-page',
        slug: 'page-demo',
        title: 'Demo title',
        headline: i18nPair,
        category_id: 'cat-web',
        engine: 'Unity',
        started_on: '2024-09-01',
        ended_on: '2025-01-15',
        team_size: 4,
        team_note: { en: 'two devs' },
        role: { en: 'Developer' },
        summary: { en: 'Lead copy.' },
        outcome: { en: '250K+ downloads' },
        highlights: [],
        tech: ['C#', 'Unity'],
        links: { store: null, site: null, source: null, video: null },
        metrics: {
          downloads: {
            mode: 'as_of',
            sources: [
              {
                store: 'google_play',
                source: 'play',
                value: '200K',
                as_of: 'Jan 2025',
                fetched_at: null,
              },
            ],
          },
        },
        featured: true,
        published: true,
        sort: 1,
      },
      {
        id: 'proj-next',
        slug: 'next-demo',
        title: 'Next demo',
        headline: { en: 'Next headline' },
        category_id: 'cat-web',
        engine: 'React',
        started_on: '2023-01-01',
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
        published: true,
        sort: 2,
      },
    ],
    project_section: [
      {
        id: 'sec-blocks',
        project_id: 'proj-page',
        slug: 'blocks',
        title: i18nPair,
        sort: 1,
      },
    ],
    project_block: [
      {
        id: 'blk-text',
        section_id: 'sec-blocks',
        kind: 'text',
        heading: { en: 'Heading' },
        body: { en: 'Para one.\n\nPara two.' },
        items: [],
        width: null,
        arrangement: null,
        motion: null,
        sort: 1,
      },
      {
        id: 'blk-cards',
        section_id: 'sec-blocks',
        kind: 'cards',
        heading: null,
        body: null,
        items: [{ title: { en: 'Card' }, text: { en: 'Detail' } }],
        width: null,
        arrangement: null,
        motion: null,
        sort: 2,
      },
      {
        id: 'blk-stats',
        section_id: 'sec-blocks',
        kind: 'stats',
        heading: null,
        body: null,
        items: [{ figure: '10K', caption: { en: 'Users' } }],
        width: null,
        arrangement: null,
        motion: null,
        sort: 3,
      },
      {
        id: 'blk-quote',
        section_id: 'sec-blocks',
        kind: 'quote',
        heading: { en: 'Lead' },
        body: { en: 'Quoted line.' },
        items: [],
        width: null,
        arrangement: null,
        motion: null,
        sort: 4,
      },
      {
        id: 'blk-media',
        section_id: 'sec-blocks',
        kind: 'media',
        heading: null,
        body: null,
        items: [],
        width: 'full',
        arrangement: null,
        motion: null,
        sort: 5,
      },
      {
        id: 'blk-gallery',
        section_id: 'sec-blocks',
        kind: 'gallery',
        heading: null,
        body: null,
        items: [],
        width: null,
        arrangement: 'row',
        motion: null,
        sort: 6,
      },
      {
        id: 'blk-embed',
        section_id: 'sec-blocks',
        kind: 'embed',
        heading: null,
        body: null,
        items: [],
        width: null,
        arrangement: null,
        motion: null,
        sort: 7,
      },
    ],
    project_media: [
      {
        id: 'med-media',
        project_id: 'proj-page',
        slot: 'block',
        block_id: 'blk-media',
        kind: 'image',
        path: '/assets/one.png',
        url: null,
        poster_path: null,
        playback: null,
        alt: { en: 'Still' },
        caption: { en: 'Caption one' },
        width: 800,
        height: 500,
        speed: 'still',
        sort: 1,
      },
      {
        id: 'med-g1',
        project_id: 'proj-page',
        slot: 'block',
        block_id: 'blk-gallery',
        kind: 'image',
        path: '/assets/two.png',
        url: null,
        poster_path: null,
        playback: null,
        alt: { en: 'Two' },
        caption: { en: 'Caption two' },
        width: 400,
        height: 300,
        speed: 'still',
        sort: 1,
      },
      {
        id: 'med-g2',
        project_id: 'proj-page',
        slot: 'block',
        block_id: 'blk-gallery',
        kind: 'image',
        path: '/assets/three.png',
        url: null,
        poster_path: null,
        playback: null,
        alt: { en: 'Three' },
        caption: { en: 'Caption three' },
        width: 400,
        height: 300,
        speed: 'still',
        sort: 2,
      },
      {
        id: 'med-embed',
        project_id: 'proj-page',
        slot: 'block',
        block_id: 'blk-embed',
        kind: 'embed',
        path: null,
        url: 'https://example.com/watch',
        poster_path: '/assets/poster.jpg',
        playback: null,
        alt: { en: 'Walkthrough' },
        caption: { en: 'Walkthrough' },
        width: 640,
        height: 360,
        speed: 'still',
        sort: 1,
      },
      {
        id: 'med-cover-next',
        project_id: 'proj-next',
        slot: 'cover',
        block_id: null,
        kind: 'image',
        path: '/assets/cover.png',
        url: null,
        poster_path: null,
        playback: null,
        alt: { en: 'Cover' },
        caption: null,
        width: 320,
        height: 200,
        speed: 'still',
        sort: 1,
      },
    ],
    ...overrides,
  };
}

describe('project page parts', () => {
  const locales = ['en', 'vi'] as const;

  it.each(locales)('back link keeps works query (%s)', (locale) => {
    const html = renderToString(
      <ProjectBackLink
        locale={locale}
        worksState={{ layout: 'grid', categorySlug: 'web', deckIndex: 1 }}
      />,
    );
    expect(html).toContain('layout=grid');
    expect(html).toContain('cat=web');
    expect(html).toContain(worksIndexHref(locale, { layout: 'grid', categorySlug: 'web', deckIndex: 1 }).replace(/&/g, '&amp;'));
  });

  it.each(locales)('facts panel order and labels (%s)', (locale) => {
    const snapshot = buildSnapshot(pageFixtureRows(), locale);
    const project = snapshot.projects.find((p) => p.slug === 'page-demo')!;
    const entries = buildFactEntries(locale, project);
    const keys = entries.map((e) => e.labelKey);
    expect(keys).toEqual([
      'plain.project.facts.role',
      'plain.project.facts.team',
      'plain.project.facts.timeline',
      'plain.project.facts.engine',
      'plain.project.facts.technology',
      'plain.project.facts.result',
    ]);
    const html = renderToString(
      <ProjectFactsPanel locale={locale} project={project} />,
    );
    expect(html).toContain(t(locale, 'plain.project.facts.timeline'));
    expect(html).not.toContain(t(locale, 'plain.projects.category'));
  });

  it('omits team row when solo with no note', () => {
    const snapshot = buildSnapshot(
      pageFixtureRows({
        project: [
          {
            ...pageFixtureRows().project![0]!,
            team_size: null,
            team_note: { en: '' },
          },
        ],
      }),
      'en',
    );
    const project = snapshot.projects[0]!;
    const keys = buildFactEntries('en', project).map((e) => e.labelKey);
    expect(keys).not.toContain('plain.project.facts.team');
  });
});

describe('project page blocks', () => {
  const locales = ['en', 'vi'] as const;

  it.each(locales)('renders every block kind (%s)', (locale) => {
    const snapshot = buildSnapshot(pageFixtureRows(), locale);
    const section = snapshot.projects[0]!.sections[0]!;
    const counter = createFigureCounter();
    const html = section.blocks
      .map((block) =>
        renderToString(
          <ProjectBlock locale={locale} block={block} counter={counter} />,
        ),
      )
      .join('\n');
    expect(html).toContain('Para one.');
    expect(html).toContain('Card');
    expect(html).toContain('10K');
    expect(html).toContain('Quoted line.');
    expect(html).toContain(t(locale, 'plain.project.figure').replace('{n}', '01'));
    expect(html).toContain(t(locale, 'plain.project.figure').replace('{n}', '03'));
    expect(html).toContain('data-embed="https://example.com/watch"');
  });
});

describe('project page integration', () => {
  it('empty sections shows the story fallback', () => {
    const snapshot = buildSnapshot(
      pageFixtureRows({
        project_section: [],
        project_block: [],
        project_media: (pageFixtureRows().project_media ?? []).filter(
          (row) =>
            typeof row === 'object' &&
            row !== null &&
            'slot' in row &&
            (row as { slot: string }).slot === 'cover',
        ),
      }),
      'en',
    );
    const html = renderToString(
      <ProjectPage locale="en" snapshot={snapshot} slug="page-demo" />,
    );
    expect(html).toContain(t('en', 'plain.project.story.title'));
    expect(html).toContain(t('en', 'plain.comingSoon'));
    expect(html).toContain('#the-story');
  });

  it('renders closing next link and duplicate back links', () => {
    const snapshot = buildSnapshot(pageFixtureRows(), 'en');
    const html = renderToString(
      <ProjectPage
        locale="en"
        snapshot={snapshot}
        slug="page-demo"
        worksState={{ layout: 'deck', categorySlug: 'all', deckIndex: 0 }}
      />,
    );
    const backLabel = t('en', 'plain.projects.back');
    expect([...html.matchAll(new RegExp(backLabel, 'g'))].length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('Next demo');
    expect(html).toContain('project-page__rail');
    expect(html).toContain('href="#blocks"');
  });
});