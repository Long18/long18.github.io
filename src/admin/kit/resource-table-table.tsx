import { Fragment, type ReactNode } from 'react';

import type { ColumnSort, TableColumn } from './resource-table-state';
import { ResourceTableRow } from './resource-table-row';
import { ResourceTableSortButton } from './resource-table-sort-button';
import { adminText } from '../admin-text';

type ResourceTableTableProps<T extends { id: string }> = {
  displayRows: T[];
  columns: TableColumn<T>[];
  selectedId: string | null;
  sort: ColumnSort;
  showGrip: boolean;
  showRank: boolean;
  gripEnabled: boolean;
  reordering: boolean;
  narrowed: boolean;
  hasPagedReorder: boolean;
  rankLabel?: string;
  dragSortable: boolean;
  expandedRow?: (row: T) => ReactNode;
  onSort: (columnId: string) => void;
  onSelect: (id: string) => void;
  onMoveRow?: (id: string, delta: -1 | 1) => void;
  onDragStart: (id: string) => void;
  onDragOver: (targetId: string, after: boolean) => void;
  onDragEnd: () => void;
};

export function ResourceTableTable<T extends { id: string }>({
  displayRows,
  columns,
  selectedId,
  sort,
  showGrip,
  showRank,
  gripEnabled,
  reordering,
  narrowed,
  hasPagedReorder,
  rankLabel,
  dragSortable,
  expandedRow,
  onSort,
  onSelect,
  onMoveRow,
  onDragStart,
  onDragOver,
  onDragEnd,
}: ResourceTableTableProps<T>) {
  const ariaSort = (columnId: string) => {
    if (sort?.columnId !== columnId) return 'none' as const;
    return sort.direction === 'asc' ? ('ascending' as const) : ('descending' as const);
  };

  const colSpan = columns.length + (showGrip ? 1 : 0) + (showRank ? 1 : 0);

  return (
    <table
      className="table cards"
      data-reorder-table={hasPagedReorder ? '' : undefined}
      data-sorted={sort ? '' : undefined}
      data-filtered={narrowed && !reordering ? '' : undefined}
    >
      <thead>
        <tr>
          {showGrip ? <th scope="col" /> : null}
          {showRank ? <th scope="col">{rankLabel ?? ''}</th> : null}
          {columns.map((col) => (
            <th key={col.id} scope="col" aria-sort={col.sortable !== false ? ariaSort(col.id) : undefined}>
              {col.sortable !== false && !reordering ? (
                <ResourceTableSortButton
                  label={col.label ?? col.id}
                  columnId={col.id}
                  sort={sort}
                  onSort={onSort}
                />
              ) : (
                (col.label ?? col.id)
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody data-sortable={dragSortable ? '' : undefined}>
        {displayRows.length === 0 ? (
          <tr>
            <td colSpan={colSpan} className="muted">
              {adminText.kit.nothingMatches}
            </td>
          </tr>
        ) : (
          displayRows.map((row, index) => (
            <Fragment key={row.id}>
            <ResourceTableRow
              row={row}
              columns={columns}
              selectedId={selectedId}
              expanded={expandedRow ? row.id === selectedId : undefined}
              showGrip={showGrip}
              gripEnabled={gripEnabled}
              reorderMode={reordering}
              rank={showRank ? String(index + 1).padStart(2, '0') : undefined}
              moveDisabled={{ up: index === 0, down: index === displayRows.length - 1 }}
              onSelect={onSelect}
              onMoveRow={onMoveRow}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDragEnd={onDragEnd}
            />
            {expandedRow && row.id === selectedId ? (
              <tr className="table__expanded">
                <td colSpan={colSpan}>{expandedRow(row)}</td>
              </tr>
            ) : null}
            </Fragment>
          ))
        )}
      </tbody>
    </table>
  );
}