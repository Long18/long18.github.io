import { ChevronDown, ChevronUp, GripVertical } from 'runeicons-react';
import type { DragEvent, KeyboardEvent, ReactNode } from 'react';

import { adminText } from '../admin-text';
import { kitText } from './kit-text';
import type { TableColumn } from './resource-table-state';

type ResourceTableRowProps<T extends { id: string }> = {
  row: T;
  columns: TableColumn<T>[];
  selectedId: string | null;
  /** Set when the table expands rows: whether this one is open. */
  expanded?: boolean;
  showGrip: boolean;
  gripEnabled: boolean;
  reorderMode: boolean;
  rank?: string;
  moveDisabled?: { up: boolean; down: boolean };
  onSelect: (id: string) => void;
  onMoveRow?: (id: string, delta: -1 | 1) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string, after: boolean) => void;
  onDragEnd: () => void;
};

export function ResourceTableRow<T extends { id: string }>({
  row,
  columns,
  selectedId,
  expanded,
  showGrip,
  gripEnabled,
  reorderMode,
  rank,
  moveDisabled,
  onSelect,
  onMoveRow,
  onDragStart,
  onDragOver,
  onDragEnd,
}: ResourceTableRowProps<T>) {
  const gripKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!gripEnabled || !onMoveRow) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onMoveRow(row.id, -1);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      onMoveRow(row.id, 1);
    }
  };

  const dragProps = gripEnabled
    ? {
        draggable: true,
        onDragStart: (e: DragEvent<HTMLTableRowElement>) => {
          e.stopPropagation();
          onDragStart(row.id);
        },
        onDragOver: (e: DragEvent<HTMLTableRowElement>) => {
          e.preventDefault();
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          onDragOver(row.id, e.clientY > rect.top + rect.height / 2);
        },
        onDragEnd: () => onDragEnd(),
      }
    : {};

  return (
    <tr
      key={row.id}
      data-row-link=""
      aria-selected={row.id === selectedId}
      aria-expanded={expanded}
      tabIndex={reorderMode ? -1 : 0}
      onClick={() => !reorderMode && onSelect(row.id)}
      onKeyDown={(e) => {
        if (reorderMode) return;
        if (e.key === 'Enter') onSelect(row.id);
      }}
      {...dragProps}
    >
      {showGrip ? (
        <td className="grip">
          <button
            type="button"
            className="icon-btn"
            tabIndex={gripEnabled ? 0 : -1}
            aria-label={kitText.dragHandle}
            disabled={!gripEnabled}
            onKeyDown={gripKeyDown}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical aria-hidden />
          </button>
        </td>
      ) : null}
      {rank !== undefined ? (
        <td className="num">
          {rank}
          {reorderMode && onMoveRow ? (
            <span className="moves">
              <button
                type="button"
                className="icon-btn"
                disabled={moveDisabled?.up}
                aria-label={adminText.kit.moveUp}
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveRow(row.id, -1);
                }}
              >
                <ChevronUp />
              </button>
              <button
                type="button"
                className="icon-btn"
                disabled={moveDisabled?.down}
                aria-label={adminText.kit.moveDown}
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveRow(row.id, 1);
                }}
              >
                <ChevronDown />
              </button>
            </span>
          ) : null}
        </td>
      ) : null}
      {columns.map((col) => (
        <td key={col.id} className={col.className} data-label={col.label ?? col.id}>
          {cellContent(col, row)}
        </td>
      ))}
    </tr>
  );
}

function cellContent<T extends { id: string }>(col: TableColumn<T>, row: T): ReactNode {
  return col.render ? col.render(row) : col.getValue(row);
}