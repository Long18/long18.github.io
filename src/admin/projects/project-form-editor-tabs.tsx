import type { PublishCheckTab } from './publish-checks';
import { projectsText } from './projects-text';

export type ProjectEditorTab = PublishCheckTab;

const tabLabels: Record<ProjectEditorTab, string> = {
  basics: projectsText.editorTabs.basics,
  card: projectsText.editorTabs.card,
  page: projectsText.editorTabs.page,
};

type ProjectFormEditorTabsProps = {
  active: ProjectEditorTab;
  marked: Partial<Record<ProjectEditorTab, boolean>>;
  onSelect: (tab: ProjectEditorTab) => void;
};

export function ProjectFormEditorTabs({
  active,
  marked,
  onSelect,
}: ProjectFormEditorTabsProps) {
  return (
    <div
      className="flex flex-wrap gap-1 border-b border-zinc-800 pb-2"
      role="tablist"
      aria-label={projectsText.editorTabs.label}
    >
      {(Object.keys(tabLabels) as ProjectEditorTab[]).map((tab) => {
        const selected = active === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`project-editor-tab-${tab}`}
            aria-selected={selected}
            aria-controls={`project-editor-panel-${tab}`}
            className={`rounded px-3 py-1.5 text-sm ${
              selected ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            onClick={() => onSelect(tab)}
          >
            {tabLabels[tab]}
            {marked[tab] ? (
              <span className="ml-1 text-amber-400" aria-hidden>
                •
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}