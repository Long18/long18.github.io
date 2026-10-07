import { useSearchParams } from 'react-router';

import '../admin-projects.css';

import { CategoriesTab } from './categories-tab';
import { parseProjectsTab } from './projects-helpers';
import { ProjectsTab } from './projects-tab';
import { SectionTabsView } from './section-tabs-view';

export function ProjectsSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseProjectsTab(searchParams.get('tab'));

  const onTabChange = (tab: ReturnType<typeof parseProjectsTab>) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'projects') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  return (
    <div>
      <SectionTabsView activeTab={activeTab} onTabChange={onTabChange} />
      {activeTab === 'projects' ? <ProjectsTab /> : <CategoriesTab />}
    </div>
  );
}