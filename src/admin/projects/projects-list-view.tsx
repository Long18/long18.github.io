import type { CategoryRow, ProjectRow } from '../../content/schema';
import { ResourceTable } from '../kit/resource-table';
import type { TableColumn } from '../kit/resource-table';

import { PanelToolbar } from './panel-toolbar';
import { projectsText } from './projects-text';

type ProjectsListReorderProps = {
  active: boolean;
  order: string[];
  movedCount: number;
  saving: boolean;
  onMoveRow: (id: string, delta: -1 | 1) => void;
  onSave: () => void;
  onCancel: () => void;
};

type ProjectsListViewProps = {
  rows: ProjectRow[];
  allRows: ProjectRow[];
  columns: TableColumn<ProjectRow>[];
  categories: CategoryRow[];
  categoryFilter: string | null;
  onCategoryFilter: (id: string | null) => void;
  onStartReorder: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  listEmpty: boolean;
  reorder: ProjectsListReorderProps;
};

const projectsIntro = (
  <>
    Open a project to edit it. <b>Reorder</b> sets the order of the Works index, &ldquo;N / 26&rdquo; and the next
    project.
  </>
);

export function ProjectsListView({
  rows,
  allRows,
  columns,
  categories,
  categoryFilter,
  onCategoryFilter,
  onStartReorder,
  onSelect,
  onNew,
  listEmpty,
  reorder,
}: ProjectsListViewProps) {
  const chips = [
    { id: null, label: projectsText.filterLabel(projectsText.allCategories, allRows.length) },
    ...categories.map((c) => ({
      id: c.id,
      label: projectsText.filterLabel(c.label.en, allRows.filter((r) => r.category_id === c.id).length),
    })),
  ];

  const tableRows = reorder.active ? allRows : rows;

  return (
    <>
      <PanelToolbar intro={projectsIntro}>
        {!reorder.active ? (
          <>
            <button className="btn" type="button" onClick={onStartReorder}>
              {projectsText.reorder}
            </button>
            <button className="btn" type="button" onClick={onNew}>
              {projectsText.newProject}
            </button>
          </>
        ) : null}
      </PanelToolbar>
      {listEmpty ? (
        <p className="muted">{projectsText.emptyProjects}</p>
      ) : (
        <ResourceTable
          rows={tableRows}
          columns={columns}
          onSelect={onSelect}
          title={projectsText.tabProjects}
          searchPlaceholder={projectsText.searchProjects}
          narrowedByFilter={categoryFilter !== null}
          pagedReorder={
            reorder.active
              ? {
                  active: true,
                  order: reorder.order,
                  movedCount: reorder.movedCount,
                  saving: reorder.saving,
                  onMoveRow: reorder.onMoveRow,
                  onSave: reorder.onSave,
                  onCancel: reorder.onCancel,
                  rankLabel: projectsText.columns.sort,
                }
              : undefined
          }
          toolbar={
            <div className="seg" aria-label={projectsText.categoryFilter}>
              {chips.map((chip) => (
                <button
                  key={chip.id ?? 'all'}
                  type="button"
                  aria-pressed={categoryFilter === chip.id}
                  onClick={() => onCategoryFilter(chip.id)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          }
        />
      )}
    </>
  );
}