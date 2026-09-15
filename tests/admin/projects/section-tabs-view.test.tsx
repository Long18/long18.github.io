import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SectionTabsView } from '../../../src/admin/projects/section-tabs-view';
import { projectsText } from '../../../src/admin/projects/projects-text';

describe('SectionTabsView', () => {
  it('renders both tab labels', () => {
    const html = renderToString(
      <SectionTabsView activeTab="projects" onTabChange={() => {}} />,
    );
    expect(html).toContain(projectsText.tabProjects);
    expect(html).toContain(projectsText.tabCategories);
  });
});