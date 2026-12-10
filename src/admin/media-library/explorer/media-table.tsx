import type { SupabaseClient } from '@supabase/supabase-js';
import type { KeyboardEvent, MouseEvent } from 'react';

import { ResourceTableSortButton } from '../../kit/resource-table-sort-button';
import type { ColumnSort } from '../../kit/resource-table-state';
import { mediaLibraryText as t } from '../media-library-text';
import { fileTypeLabel, formatBytes, formatDate } from './media-format';
import type { MediaRow } from './media-index';
import { MediaItemMenu, type MediaItemActions } from './media-item-menu';
import { MediaNameInput } from './media-name-input';
import { MediaMarks } from '../tools/media-marks';
import { MediaThumb } from './media-thumb';
import type { MediaDrag } from './use-media-drag';

export type MediaViewProps = {
  client: SupabaseClient;
  rows: MediaRow[];
  selected: Set<string>;
  renaming: { id: string; error: string | null; attempt: number } | null;
  actions: MediaItemActions;
  onPointerSelect: (row: MediaRow, event: MouseEvent) => void;
  onToggle: (row: MediaRow) => void;
  onKey: (row: MediaRow, event: KeyboardEvent) => void;
  onRenameCommit: (row: MediaRow, name: string) => void;
  onRenameCancel: () => void;
  drag: MediaDrag;
  /** Ids an action or drag on this row works on. */
  dragIds: (row: MediaRow) => string[];
  cutIds: ReadonlySet<string>;
  canPaste: boolean;
  /** Tag names on each file. */
  tags: Map<string, string[]>;
};

const SORTABLE = ['name', 'type', 'size', 'used', 'modified'] as const;

export function MediaTable(props: MediaViewProps & { sort: ColumnSort; onSort: (columnId: string) => void; allSelected: boolean; onToggleAll: () => void }) {
  const { client, rows, selected, renaming, actions, sort } = props;
  const ariaSort = (id: string) =>
    sort?.columnId === id ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <table className="table mlib-table">
      <thead>
        <tr>
          <th className="mlib-col-check">
            <input type="checkbox" aria-label={t.selectAll} checked={props.allSelected} onChange={props.onToggleAll} />
          </th>
          <th className="mlib-col-thumb" aria-hidden />
          {SORTABLE.map((id) => (
            <th key={id} aria-sort={ariaSort(id)} className={id === 'size' || id === 'used' ? 'num' : undefined}>
              <ResourceTableSortButton label={t.columns[id]} columnId={id} sort={sort} onSort={props.onSort} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const isRenaming = renaming?.id === row.id;
          return (
            <MediaItemMenu key={row.id} row={row} actions={actions} canPaste={props.canPaste}>
              <tr
                data-media-id={row.id}
                data-cut={props.cutIds.has(row.id) ? '' : undefined}
                {...props.drag.source(() => props.dragIds(row))}
                {...(row.kind === 'folder' ? props.drag.target(row.id) : {})}
                tabIndex={0}
                aria-selected={selected.has(row.id)}
                onClick={(e) => props.onPointerSelect(row, e)}
                onDoubleClick={() => actions.onOpen(row)}
                onKeyDown={(e) => props.onKey(row, e)}
              >
                <td className="mlib-col-check">
                  <input
                    type="checkbox"
                    aria-label={t.selectRow(row.name)}
                    checked={selected.has(row.id)}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => props.onToggle(row)}
                  />
                </td>
                <td className="mlib-col-thumb">
                  <span className="mlib-thumb">
                    <MediaThumb client={client} row={row} />
                  </span>
                </td>
                <td className="mlib-col-name">
                  {isRenaming ? (
                    <MediaNameInput
                      key={renaming.attempt}
                      name={row.name}
                      isFolder={row.kind === 'folder'}
                      error={renaming.error}
                      onCommit={(name) => props.onRenameCommit(row, name)}
                      onCancel={props.onRenameCancel}
                    />
                  ) : (
                    <>
                      <span className="mlib-name">{row.name}</span>
                      <MediaMarks row={row} tags={props.tags.get(row.id) ?? []} />
                    </>
                  )}
                </td>
                <td>
                  {row.kind === 'folder'
                    ? `${t.folderType} · ${t.folderItems(row.items)}`
                    : fileTypeLabel(row.item.mime_type, row.name)}
                </td>
                <td className="num">{formatBytes(row.size)}</td>
                <td className="num">
                  {row.kind === 'asset' ? (
                    <button
                      type="button"
                      className={row.usedIn === 0 ? 'badge badge--warn mlib-used' : 'badge mlib-used'}
                      onClick={(e) => {
                        e.stopPropagation();
                        actions.onPreview(row);
                      }}
                    >
                      {t.usedIn(row.usedIn)}
                    </button>
                  ) : null}
                </td>
                <td>{formatDate(row.modified)}</td>
              </tr>
            </MediaItemMenu>
          );
        })}
      </tbody>
    </table>
  );
}
