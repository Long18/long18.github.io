import type { CategoryRow } from '../../content/schema';
import { ResourceTable } from '../kit/resource-table';
import type { TableColumn } from '../kit/resource-table';
import { moveRowInOrder } from '../kit/resource-table-state';

import { PanelToolbar } from './panel-toolbar';
import { projectsText } from './projects-text';

type CategoriesListViewProps = {
  rows: CategoryRow[];
  columns: TableColumn<CategoryRow>[];
  onSelect: (id: string) => void;
  onNew: () => void;
  onReorderIds: (ids: string[]) => void;
  empty: boolean;
  selectedId?: string | null;
};

export function CategoriesListView({
  rows,
  columns,
  onSelect,
  onNew,
  onReorderIds,
  empty,
  selectedId,
}: CategoriesListViewProps) {
  const ids = rows.map((r) => r.id);

  return (
    <>
      <PanelToolbar intro={projectsText.categoriesIntro}>
        <button className="btn" type="button" onClick={onNew}>
          {projectsText.newCategory}
        </button>
      </PanelToolbar>
      {empty ? (
        <p className="muted">{projectsText.emptyCategories}</p>
      ) : (
        <ResourceTable
          rows={rows}
          columns={columns}
          onSelect={onSelect}
          selectedId={selectedId}
          title={projectsText.categoriesHeading(rows.length)}
          dragReorder={{
            onMoveRow: (id, delta) => onReorderIds(moveRowInOrder(ids, id, delta)),
            onDragTo: onReorderIds,
          }}
        />
      )}
    </>
  );
}