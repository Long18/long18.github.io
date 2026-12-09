import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

import { ListDetailLayout } from '../../kit/list-detail-layout';
import { ResourceTablePager } from '../../kit/resource-table-pager';
import { pageRows, totalPages } from '../../kit/resource-table-state';
import { MediaHealthView } from '../health/media-health-view';
import type { ShareTarget } from '../data/media-share-rpc';
import { mediaLibraryText as t } from '../media-library-text';
import { MediaSharesView } from '../share/media-shares-view';
import { ShareDialog } from '../share/share-dialog';
import type { PickedFile } from '../upload/upload-entries';
import { enqueueUploads, onUploadsDone } from '../upload/upload-store';
import { useUploadDrop } from '../upload/use-upload-drop';
import { MediaAskDialogs } from './media-ask-dialogs';
import { MediaBreadcrumb } from './media-breadcrumb';
import { useMediaClipboard } from './media-clipboard';
import { MediaEmpty } from './media-empty';
import { MediaGrid } from './media-grid';
import type { MediaIndex, MediaRow } from './media-index';
import type { MediaItemActions } from './media-item-menu';
import { explorerKeyAction } from './media-keys';
import { MediaPreview } from './media-preview';
import { MediaRail } from './media-rail';
import { MediaTable } from './media-table';
import { canDropInto, selectionOf, selectionSize, targetIds, type TrashRow } from './media-targets';
import { MediaToolbar } from './media-toolbar';
import { MediaTrashView } from './media-trash-view';
import { useExplorer } from './use-explorer';
import { useMediaActions } from './use-media-actions';
import { useMediaDrag } from './use-media-drag';
import { useMediaView } from './use-media-view';

type MediaExplorerProps = { client: SupabaseClient; index: MediaIndex; trash: TrashRow[]; refresh: () => void };

/** File explorer over the library: places rail, path, list or grid, the chosen file's detail, Health and the Trash. */
export function MediaExplorer({ client, index, trash, refresh }: MediaExplorerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const x = useExplorer(client, index, refresh, listRef);
  const actions = useMediaActions(client, index, refresh);
  const clip = useMediaClipboard((s) => s.clip);
  const [view, setView] = useMediaView();
  const [paging, setPaging] = useState({ folderId: x.folderId, page: 1 });
  const page = paging.folderId === x.folderId ? paging.page : 1;
  const setPage = (n: number) => setPaging({ folderId: x.folderId, page: n });
  const [pageSize, setPageSize] = useState(50);
  const [sharing, setSharing] = useState<ShareTarget | null>(null);
  const upload = (picked: PickedFile[]) => enqueueUploads(client, picked, x.folderId);
  const drop = useUploadDrop(upload);
  useEffect(() => onUploadsDone(refresh), [refresh]);
  const drag = useMediaDrag(index, x.folderId, (selection, targetId, copy) =>
    void (copy ? actions.copy : actions.move)(selection, targetId),
  );

  const ids = (row: MediaRow) => targetIds(row, x.selectedIds);
  const sel = (row: MediaRow) => selectionOf(ids(row), index);
  const canPasteHere =
    clip !== null && canDropInto(index, clip.selection.folderIds, x.folderId, clip.sourceId, clip.mode === 'copy');
  const cutIds = useMemo(
    () => new Set(clip?.mode === 'cut' ? [...clip.selection.folderIds, ...clip.selection.assetIds] : []),
    [clip],
  );
  const itemActions: MediaItemActions = {
    ...x.view.actions,
    onCut: (row) => actions.cut(sel(row), x.folderId),
    onCopy: (row) => actions.copyToClipboard(sel(row), x.folderId),
    onPasteInto: (row) => actions.paste(row.id),
    onMoveTo: (row) => actions.pick('move', sel(row), x.folderId),
    onCopyTo: (row) => actions.pick('copy', sel(row), x.folderId),
    onTrash: (row) => void actions.trash(sel(row)),
    onShare: (row) => setSharing({ type: row.kind, id: row.id, name: row.name }),
  };
  const onKey = (row: MediaRow, e: KeyboardEvent) => {
    const action = explorerKeyAction(e);
    if (action === 'cut' || action === 'copy' || action === 'trash') {
      e.preventDefault();
      ({ cut: itemActions.onCut, copy: itemActions.onCopy, trash: itemActions.onTrash })[action](row);
    } else if (action === 'paste') {
      e.preventDefault();
      if (canPasteHere) actions.paste(x.folderId);
    } else {
      x.view.onKey(row, e);
    }
  };

  const totalFiles = [...index.childAssets.values()].reduce((n, list) => n + list.length, 0);
  const shown = pageRows(x.rows, page, pageSize);
  const viewProps = {
    ...x.view,
    client,
    rows: shown,
    selected: x.selectedIds,
    renaming: x.renaming,
    actions: itemActions,
    onKey,
    drag,
    dragIds: ids,
    cutIds,
    canPaste: clip !== null,
  };

  const list = (
    <section className="card mlib-main" aria-labelledby="mlib-path" data-drop={drop.over ? '' : undefined} {...drop.handlers}>
      <div className="card__head mlib-head">
        <h2 id="mlib-path" className="sr-only">
          {x.path.at(-1)?.name ?? t.allFiles}
        </h2>
        <MediaBreadcrumb path={x.path} onOpen={(id) => x.openFolder(id, x.folderId)} drag={drag} />
        <MediaToolbar
          view={view}
          onView={setView}
          selectedCount={x.selectedIds.size}
          pasteCount={canPasteHere && clip ? selectionSize(clip.selection) : 0}
          onPaste={() => actions.paste(x.folderId)}
          onNewFolder={() => void x.onNewFolder()}
          onUpload={upload}
        />
      </div>
      {x.actionError ? (
        <p className="note note--bad" role="alert">
          {x.actionError}
        </p>
      ) : null}
      {drop.over ? (
        <p className="mlib-drop-hint" aria-hidden>
          {t.upload.dropHint}
        </p>
      ) : null}
      <div className="card__body mlib-list" ref={listRef}>
        {x.rows.length === 0 ? (
          <MediaEmpty onNewFolder={() => void x.onNewFolder()} onUpload={upload} />
        ) : view === 'grid' ? (
          <MediaGrid {...viewProps} />
        ) : (
          <MediaTable {...viewProps} sort={x.sort} onSort={x.onSort} allSelected={x.allSelected} onToggleAll={x.view.onToggleAll} />
        )}
      </div>
      {x.rows.length > pageSize ? (
        <ResourceTablePager
          resultCount={x.rows.length}
          page={page}
          pages={totalPages(x.rows.length, pageSize)}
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

  return (
    <div className="mlib">
      <MediaRail
        index={index}
        currentId={x.path[0]?.id ?? null}
        place={x.place}
        totalFiles={totalFiles}
        trashCount={trash.length}
        drag={drag}
        onOpen={(id) => x.openFolder(id)}
        onOpenPlace={x.openPlace}
      />
      {x.place === 'trash' ? (
        <MediaTrashView client={client} index={index} rows={trash} refresh={refresh} />
      ) : x.place === 'health' ? (
        <MediaHealthView client={client} index={index} refresh={refresh} />
      ) : x.place === 'shares' ? (
        <MediaSharesView client={client} index={index} />
      ) : (
        <ListDetailLayout
          list={list}
          detailTitle={x.preview?.name}
          onCloseDetail={x.closePreview}
          detail={x.preview && x.preview.kind === 'asset' ? (
              <MediaPreview
                client={client}
                asset={x.preview.item}
                onStep={x.stepPreview}
                refresh={refresh}
                onShare={() => x.preview && setSharing({ type: 'asset', id: x.preview.id, name: x.preview.name })}
              />
            ) : null}
        />
      )}
      <MediaAskDialogs client={client} index={index} actions={actions} />
      {sharing ? <ShareDialog client={client} target={sharing} onClose={() => setSharing(null)} /> : null}
    </div>
  );
}
