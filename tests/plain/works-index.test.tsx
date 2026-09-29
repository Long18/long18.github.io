import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { ProjectsIndexPage } from '../../src/plain/projects-index-page';
import {
  filterWorksByCategory,
  publishedWorksProjects,
  worksCategoryChips,
} from '../../src/plain/works/works-data';
import {
  buildWorksSearch,
  parseWorksQuery,
  worksIndexHref,
} from '../../src/plain/works/works-query';

describe('works query', () => {
  it('parses layout, category and deck index', () => {
    expect(parseWorksQuery('')).toEqual({
      layout: 'showcase',
      categorySlug: 'all',
      deckIndex: 0,
    });
    expect(parseWorksQuery('?layout=grid&cat=web&deck=2')).toEqual({
      layout: 'grid',
      categorySlug: 'web',
      deckIndex: 2,
    });
    expect(parseWorksQuery('?layout=invalid')).toEqual({
      layout: 'showcase',
      categorySlug: 'all',
      deckIndex: 0,
    });
  });

  it('builds canonical search strings', () => {
    expect(
      buildWorksSearch({
        layout: 'showcase',
        categorySlug: 'all',
        deckIndex: 0,
      }),
    ).toBe('');
    expect(
      buildWorksSearch({
        layout: 'deck',
        categorySlug: 'web',
        deckIndex: 1,
      }),
    ).toBe('?layout=deck&cat=web&deck=1');
    expect(worksIndexHref('en', { layout: 'grid', categorySlug: 'all', deckIndex: 0 })).toBe(
      '/projects/?layout=grid',
    );
  });
});

describe('works data counts', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');
  const projects = publishedWorksProjects(snapshot);

  it('lists category chips with counts', () => {
    const chips = worksCategoryChips(snapshot, projects);
    expect(chips).toHaveLength(1);
    expect(chips[0]!.slug).toBe('web');
    expect(chips[0]!.count).toBe(1);
  });

  it('filters by category slug', () => {
    const filtered = filterWorksByCategory(snapshot, projects, 'web');
    expect(filtered).toHaveLength(1);
    expect(filtered[0]!.slug).toBe('live-app');
  });
});

describe('works layouts render', () => {
  const snapshotEn = buildSnapshot(snapshotFixture, 'en');
  const snapshotVi = buildSnapshot(snapshotFixture, 'vi');

  it.each(['en', 'vi'] as const)('showcase default (%s)', (locale) => {
    const snapshot = locale === 'en' ? snapshotEn : snapshotVi;
    const html = renderToString(<ProjectsIndexPage locale={locale} snapshot={snapshot} />);
    expect(html).toContain(t(locale, 'plain.works.filter.all'));
    expect(html).toContain(t(locale, 'plain.works.layout.showcase'));
    expect(html).toContain(t(locale, 'plain.works.showcase.aria'));
    expect(html).toContain('aria-live="polite"');
  });

  it('grid layout', () => {
    const html = renderToString(
      <ProjectsIndexPage
        locale="en"
        snapshot={snapshotEn}
        search="?layout=grid"
      />,
    );
    expect(html).toContain(t('en', 'plain.works.grid.aria'));
    expect(html).toContain('works-grid__card');
  });

  it('deck layout', () => {
    const html = renderToString(
      <ProjectsIndexPage
        locale="en"
        snapshot={snapshotEn}
        search="?layout=deck"
      />,
    );
    expect(html).toContain(t('en', 'plain.works.deck.aria'));
    expect(html).toContain('works-deck__flip');
  });
});