import type { CategoryRow } from '../../content/schema';
import { ResourceTable } from '../kit/resource-table';
import type { TableColumn } from '../kit/resource-table';

import { projectsText } from './projects-text';

type CategoriesListViewProps = {
  rows: CategoryRow[];
  columns: TableColumn<CategoryRow>[];
  onSelect: (id: string) => void;
  onNew: () => void;
  empty: boolean;
};

export function CategoriesListView({
  rows,
  columns,
  onSelect,
  onNew,
  empty,
}: CategoriesListViewProps) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onNew}
        className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950"
      >
        {projectsText.newCategory}
      </button>
      {empty ? (
        <p className="text-sm text-zinc-400">{projectsText.emptyCategories}</p>
      ) : (
        <ResourceTable rows={rows} columns={columns} onSelect={onSelect} />
      )}
    </div>
  );
}