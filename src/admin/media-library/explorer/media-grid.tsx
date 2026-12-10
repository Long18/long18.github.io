import { mediaLibraryText as t } from '../media-library-text';
import { formatBytes } from './media-format';
import { MediaItemMenu } from './media-item-menu';
import { MediaMarks } from '../tools/media-marks';
import { MediaNameInput } from './media-name-input';
import type { MediaViewProps } from './media-table';
import { MediaThumb } from './media-thumb';

/** Thumbnail grid: the same items, selection, keys and menu as the table. */
export function MediaGrid(props: MediaViewProps) {
  const { client, rows, selected, renaming, actions } = props;
  return (
    <ul className="mlib-grid" aria-label={t.viewGrid}>
      {rows.map((row) => (
        <MediaItemMenu key={row.id} row={row} actions={actions} canPaste={props.canPaste}>
          <li
            className="mlib-tile"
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
            <input
              type="checkbox"
              className="mlib-tile__check"
              aria-label={t.selectRow(row.name)}
              checked={selected.has(row.id)}
              onClick={(e) => e.stopPropagation()}
              onChange={() => props.onToggle(row)}
            />
            <span className="mlib-tile__pic">
              <MediaThumb client={client} row={row} size={40} />
            </span>
            {renaming?.id === row.id ? (
              <MediaNameInput
                key={renaming.attempt}
                name={row.name}
                isFolder={row.kind === 'folder'}
                error={renaming.error}
                onCommit={(name) => props.onRenameCommit(row, name)}
                onCancel={props.onRenameCancel}
              />
            ) : (
              <span className="mlib-tile__name">{row.name}</span>
            )}
            <MediaMarks row={row} tags={props.tags.get(row.id) ?? []} />
            <span className="mlib-tile__meta muted">
              {row.kind === 'folder' ? t.folderItems(row.items) : `${formatBytes(row.size)} · ${t.usedIn(row.usedIn)}`}
            </span>
          </li>
        </MediaItemMenu>
      ))}
    </ul>
  );
}
