import { useMemo, useRef, useState, type ReactNode } from 'react';

import { kitText } from './kit-text';
import { ResourceTablePager } from './resource-table-pager';
import { ResourceTableReorderBar } from './resource-table-reorder-bar';
import { ResourceTableTable } from './resource-table-table';
import {
  filterRows,
  insertAfterDrag,
  listIsNarrowed,
  nextSort,
  pageRows,
  sortRows,
  totalPages,
  type ColumnSort,
  type TableColumn,
} from './resource-table-state';

export type { TableColumn, ColumnSort };

type PagedReorderProps = {
  active: boolean;
  order: string[];
  movedCount: number;
  saving?: boolean;
  onMoveRow: (id: string, delta: -1 | 1) => void;
  onSave: () => void;
  onCancel: () => void;
  rankLabel?: string;
};

type DragReorderProps = {
  onMoveRow: (id: string, delta: -1 | 1) => void;
  onDragTo?: (ids: string[]) => void;
};

type ResourceTableProps<T extends { id: string }> = {
  rows: T[];
  columns: TableColumn<T>[];
  onSelect: (id: string) => void;
  title?: ReactNode;
  toolbar?: ReactNode;
  selectedId?: string | null;
  searchPlaceholder?: string;
  narrowedByFilter?: boolean;
  dragReorder?: DragReorderProps;
  pagedReorder?: PagedReorderProps;
  /** Content shown in a full-width row under the selected row; the row then toggles it. */
  expandedRow?: (row: T) => ReactNode;
};

export function ResourceTable<T extends { id: string }>({
  rows,
  columns,
  onSelect,
  title,
  toolbar,
  selectedId = null,
  searchPlaceholder = kitText.searchPlaceholder,
  narrowedByFilter = false,
  dragReorder,
  pagedReorder,
  expandedRow,
}: ResourceTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<ColumnSort>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const dragId = useRef<string | null>(null);

  const reordering = pagedReorder?.active ?? false;
  const narrowed = listIsNarrowed(search, sort, narrowedByFilter);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

  const displayRows = useMemo(() => {
    if (reordering && pagedReorder) {
      return pagedReorder.order.map((id) => byId.get(id)).filter((r): r is T => Boolean(r));
    }
    const filtered = sortRows(filterRows(rows, search, columns), sort, columns);
    return pageRows(filtered, page, pageSize);
  }, [reordering, pagedReorder, byId, rows, search, sort, columns, page, pageSize]);

  const filteredCount = useMemo(() => {
    if (reordering) return rows.length;
    return filterRows(rows, search, columns).length;
  }, [reordering, rows, search, columns]);

  const pages = totalPages(filteredCount, pageSize);
  const safePage = Math.min(page, pages);
  const showGrip = Boolean(dragReorder) || Boolean(pagedReorder);
  const showRank = reordering && Boolean(pagedReorder);
  const gripEnabled = (Boolean(dragReorder) && !narrowed && !reordering) || reordering;

  const onSort = (columnId: string) => {
    if (reordering) return;
    setSort((s) => nextSort(s, columnId));
    setPage(1);
  };

  const onMoveRow = reordering ? pagedReorder?.onMoveRow : dragReorder?.onMoveRow;

  return (
    <section className="card" data-mode={reordering ? 'reorder' : undefined}>
      {reordering && pagedReorder ? (
        <ResourceTableReorderBar
          movedCount={pagedReorder.movedCount}
          saving={pagedReorder.saving}
          onSave={pagedReorder.onSave}
          onCancel={pagedReorder.onCancel}
        />
      ) : null}
      <div className="card__head">
        <h2>{title ?? kitText.resultCount(rows.length)}</h2>
        <div className="toolbar">
          <input
            className="input"
            type="search"
            value={search}
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            disabled={reordering}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          {!reordering ? toolbar : null}
        </div>
      </div>
      <ResourceTableTable
        displayRows={displayRows}
        columns={columns}
        selectedId={selectedId}
        sort={sort}
        showGrip={showGrip}
        showRank={showRank}
        gripEnabled={gripEnabled}
        reordering={reordering}
        narrowed={narrowed}
        hasPagedReorder={Boolean(pagedReorder)}
        rankLabel={pagedReorder?.rankLabel}
        dragSortable={Boolean(dragReorder) && gripEnabled}
        expandedRow={expandedRow}
        onSort={onSort}
        onSelect={onSelect}
        onMoveRow={onMoveRow}
        onDragStart={(id) => {
          dragId.current = id;
        }}
        onDragOver={(targetId, after) => {
          if (!dragId.current || !dragReorder?.onDragTo) return;
          const currentIds = rows.map((r) => r.id);
          const next = insertAfterDrag(currentIds, dragId.current, targetId, after);
          if (next.join() !== currentIds.join()) dragReorder.onDragTo(next);
        }}
        onDragEnd={() => {
          dragId.current = null;
        }}
      />
      {!reordering ? (
        <ResourceTablePager
          resultCount={filteredCount}
          page={safePage}
          pages={pages}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      ) : null}
    </section>
  );
}