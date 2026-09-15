import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildProjectColumns } from '../../../src/admin/projects/project-columns';
import { ProjectsListView } from '../../../src/admin/projects/projects-list-view';
import { projectsText } from '../../../src/admin/projects/projects-text';
import type { CategoryRow, ProjectRow } from '../../../src/content/schema';

const categories: CategoryRow[] = [
  { id: 'c1', slug: 'games', label: { en: 'Games' }, sort: 1, published: true },
];

const project: ProjectRow = {
  id: 'p1',
  slug: 'x',
  title: 'Demo',
  headline: { en: 'H' },
  category_id: 'c1',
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
  links: { store: null, site: null, source: null, video: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: false,
  published: false,
  sort: 1,
};

describe('ProjectsListView', () => {
  it('shows empty state copy', () => {
    const html = renderToString(
      <ProjectsListView
        rows={[]}
        columns={buildProjectColumns(categories)}
        categories={categories}
        categoryFilter={null}
        onCategoryFilter={() => {}}
        reorderMode={false}
        onStartReorder={() => {}}
        onSelect={() => {}}
        onNew={() => {}}
        listEmpty
      />,
    );
    expect(html).toContain(projectsText.emptyProjects);
  });

  it('renders category chip labels', () => {
    const html = renderToString(
      <ProjectsListView
        rows={[project]}
        columns={buildProjectColumns(categories)}
        categories={categories}
        categoryFilter={null}
        onCategoryFilter={() => {}}
        reorderMode={false}
        onStartReorder={() => {}}
        onSelect={() => {}}
        onNew={() => {}}
        listEmpty={false}
      />,
    );
    expect(html).toContain('Games');
  });
});