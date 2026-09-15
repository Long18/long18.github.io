import { projectsText } from './projects-text';
import type { ProjectsTabId } from './projects-helpers';

type SectionTabsViewProps = {
  activeTab: ProjectsTabId;
  onTabChange: (tab: ProjectsTabId) => void;
};

const tabs: { id: ProjectsTabId; label: string }[] = [
  { id: 'projects', label: projectsText.tabProjects },
  { id: 'categories', label: projectsText.tabCategories },
];

export function SectionTabsView({ activeTab, onTabChange }: SectionTabsViewProps) {
  return (
    <header className="mb-6 flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-semibold text-white">{projectsText.sectionTitle}</h1>
      <select
        className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-200 md:hidden"
        value={activeTab}
        onChange={(e) => onTabChange(e.target.value as ProjectsTabId)}
        aria-label={projectsText.sectionTitle}
      >
        {tabs.map((tab) => (
          <option key={tab.id} value={tab.id}>
            {tab.label}
          </option>
        ))}
      </select>
      <div className="hidden flex-wrap gap-1 md:flex" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            className={
              activeTab === tab.id
                ? 'rounded bg-amber-500/20 px-3 py-1 text-sm text-amber-200'
                : 'rounded px-3 py-1 text-sm text-zinc-400 hover:text-zinc-200'
            }
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}