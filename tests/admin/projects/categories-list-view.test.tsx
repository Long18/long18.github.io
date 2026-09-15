import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildCategoryColumns } from '../../../src/admin/projects/project-columns';
import { CategoriesListView } from '../../../src/admin/projects/categories-list-view';
import { projectsText } from '../../../src/admin/projects/projects-text';

describe('CategoriesListView', () => {
  it('renders empty state', () => {
    const html = renderToString(
      <CategoriesListView
        rows={[]}
        columns={buildCategoryColumns(new Map())}
        onSelect={() => {}}
        onNew={() => {}}
        empty
      />,
    );
    expect(html).toContain(projectsText.emptyCategories);
  });
});