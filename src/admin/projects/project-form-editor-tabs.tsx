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
    <div className="seg tabs" role="tablist" aria-label={projectsText.editorTabs.label}>
      {(Object.keys(tabLabels) as ProjectEditorTab[]).map((tab) => {
        const selected = active === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            className={marked[tab] ? 'tab-mark' : undefined}
            id={`project-editor-tab-${tab}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            aria-controls={`project-editor-panel-${tab}`}
            onClick={() => onSelect(tab)}
          >
            {tabLabels[tab]}
          </button>
        );
      })}
    </div>
  );
}