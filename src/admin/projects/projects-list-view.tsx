import type { CategoryRow, ProjectRow } from '../../content/schema';
import { ResourceTable } from '../kit/resource-table';

import { projectsText } from './projects-text';
import type { TableColumn } from '../kit/resource-table';

type ProjectsListViewProps = {
  rows: ProjectRow[];
  columns: TableColumn<ProjectRow>[];
  categories: CategoryRow[];
  categoryFilter: string | null;
  onCategoryFilter: (id: string | null) => void;
  reorderMode: boolean;
  onStartReorder: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  listEmpty: boolean;
};

export function ProjectsListView({
  rows,
  columns,
  categories,
  categoryFilter,
  onCategoryFilter,
  reorderMode,
  onStartReorder,
  onSelect,
  onNew,
  listEmpty,
}: ProjectsListViewProps) {
  if (listEmpty) {
    return (
      <div className="space-y-4">
        <Toolbar onNew={onNew} onStartReorder={onStartReorder} reorderMode={false} />
        <p className="text-sm text-zinc-400">{projectsText.emptyProjects}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Toolbar
        onNew={onNew}
        onStartReorder={onStartReorder}
        reorderMode={reorderMode}
      />
      <CategoryChips
        categories={categories}
        active={categoryFilter}
        onChange={onCategoryFilter}
      />
      {reorderMode ? null : (
        <ResourceTable rows={rows} columns={columns} onSelect={onSelect} />
      )}
    </div>
  );
}

function Toolbar({
  onNew,
  onStartReorder,
  reorderMode,
}: {
  onNew: () => void;
  onStartReorder: () => void;
  reorderMode: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onNew}
        className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950"
      >
        {projectsText.newProject}
      </button>
      {!reorderMode ? (
        <button
          type="button"
          onClick={onStartReorder}
          className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200"
        >
          {projectsText.reorder}
        </button>
      ) : null}
    </div>
  );
}

function CategoryChips({
  categories,
  active,
  onChange,
}: {
  categories: CategoryRow[];
  active: string | null;
  onChange: (id: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-zinc-500">{projectsText.categoryFilter}</span>
      <Chip
        label={projectsText.allCategories}
        selected={!active}
        onClick={() => onChange(null)}
      />
      {categories.map((c) => (
        <Chip
          key={c.id}
          label={c.label.en}
          selected={active === c.id}
          onClick={() => onChange(c.id)}
        />
      ))}
    </div>
  );
}

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        selected
          ? 'rounded-full bg-amber-500/20 px-3 py-0.5 text-amber-200'
          : 'rounded-full border border-zinc-700 px-3 py-0.5 text-zinc-300'
      }
    >
      {label}
    </button>
  );
}