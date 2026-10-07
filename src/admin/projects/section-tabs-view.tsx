import { SectionRouteTabs } from '../kit/section-route-tabs';

import { projectsText } from './projects-text';
import type { ProjectsTabId } from './projects-helpers';

type SectionTabsViewProps = {
  activeTab: ProjectsTabId;
  onTabChange: (tab: ProjectsTabId) => void;
};

const tabs = [
  { id: 'projects' as const, label: projectsText.tabProjects },
  { id: 'categories' as const, label: projectsText.tabCategories },
];

export function SectionTabsView({ activeTab, onTabChange }: SectionTabsViewProps) {
  return (
    <SectionRouteTabs
      title={projectsText.sectionTitle}
      intro={projectsText.sectionIntro}
      activeTab={activeTab}
      tabs={tabs}
      onTabChange={(id) => onTabChange(id as ProjectsTabId)}
    />
  );
}
