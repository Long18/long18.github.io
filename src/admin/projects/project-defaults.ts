import type { CategoryRow, ProjectRow } from '../../content/schema';

import { emptyProjectMetrics } from './projects-helpers';

export function newProjectDraft(
  categories: CategoryRow[],
  nextSort: number,
): ProjectRow {
  const categoryId = categories[0]?.id ?? 'category-placeholder';
  return {
    id: crypto.randomUUID(),
    slug: 'new-project',
    title: 'New project',
    headline: { en: 'Headline' },
    category_id: categoryId,
    engine: 'Unity',
    started_on: '2020-01-01',
    ended_on: null,
    team_size: null,
    team_note: { en: '' },
    role: { en: '' },
    summary: { en: '' },
    outcome: { en: '' },
    highlights: [],
    tech: [],
    links: { store: null, appStore: null, site: null, source: null, video: null, play: null },
    metrics: emptyProjectMetrics(),
    featured: false,
    published: false,
    sort: nextSort,
  };
}

export function newCategoryDraft(nextSort: number): import('../../content/schema').CategoryRow {
  return {
    id: crypto.randomUUID(),
    slug: 'new-category',
    label: { en: 'New category' },
    sort: nextSort,
    published: false,
  };
}