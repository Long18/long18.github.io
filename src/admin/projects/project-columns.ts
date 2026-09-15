import type { CategoryRow, ProjectRow } from '../../content/schema';

import { categoryLabel, projectYear } from './projects-helpers';
import { projectsText } from './projects-text';
import type { TableColumn } from '../kit/resource-table';

export function buildProjectColumns(
  categories: CategoryRow[],
): TableColumn<ProjectRow>[] {
  const yes = projectsText.publishedYes;
  const no = projectsText.publishedNo;
  return [
    {
      id: 'sort',
      label: projectsText.columns.sort,
      getValue: (r) => String(r.sort),
    },
    {
      id: 'title',
      label: projectsText.columns.title,
      getValue: (r) => r.title,
    },
    {
      id: 'category',
      label: projectsText.columns.category,
      getValue: (r) => categoryLabel(categories, r.category_id),
    },
    {
      id: 'year',
      label: projectsText.columns.year,
      getValue: (r) => projectYear(r),
    },
    {
      id: 'published',
      label: projectsText.columns.published,
      getValue: (r) => (r.published ? yes : no),
      sortable: false,
    },
    {
      id: 'featured',
      label: projectsText.columns.featured,
      getValue: (r) => (r.featured ? yes : no),
      sortable: false,
    },
  ];
}

export function buildCategoryColumns(
  publishedCounts: Map<string, number>,
): TableColumn<CategoryRow>[] {
  return [
    {
      id: 'sort',
      label: projectsText.columns.sort,
      getValue: (r) => String(r.sort),
    },
    {
      id: 'label',
      label: projectsText.columns.label,
      getValue: (r) => r.label.en,
    },
    {
      id: 'slug',
      label: projectsText.columns.slug,
      getValue: (r) => r.slug,
    },
    {
      id: 'projectCount',
      label: projectsText.columns.projectCount,
      getValue: (r) => String(publishedCounts.get(r.id) ?? 0),
      sortable: false,
    },
    {
      id: 'published',
      label: projectsText.columns.published,
      getValue: (r) => (r.published ? projectsText.publishedYes : projectsText.publishedNo),
      sortable: false,
    },
  ];
}