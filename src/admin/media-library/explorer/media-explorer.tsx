import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';

import { ConfirmDialog } from '../../kit/confirm-dialog';
import { ListDetailLayout } from '../../kit/list-detail-layout';
import { ResourceTablePager } from '../../kit/resource-table-pager';
import { pageRows, totalPages } from '../../kit/resource-table-state';
import { useMediaDownload } from '../download/use-media-download';
import { MediaHealthView } from '../health/media-health-view';
import { mediaLibraryText as t } from '../media-library-text';
import { MediaSharesView } from '../share/media-shares-view';
import { ShareDialog } from '../share/share-dialog';
import { MediaActivityView } from '../tools/media-activity-view';
import { MediaBulkBar } from '../tools/media-bulk-bar';
import { MediaCommandMenu } from '../tools/media-command-menu';
import { MediaNoticesView } from '../tools/media-notices-view';
import { MediaSearchBar } from '../tools/media-search-bar';
import { TagDialog } from '../tools/tag-dialog';
import { toolsText } from '../tools/tools-text';
import type { PickedFile } from '../upload/upload-entries';
import { enqueueUploads, onUploadsDone } from '../upload/upload-store';
import { useUploadDrop } from '../upload/use-upload-drop';
import { MediaAskDialogs } from './media-ask-dialogs';
import { MediaBreadcrumb } from './media-breadcrumb';
import { MediaEmpty } from './media-empty';
import { MediaGrid } from './media-grid';
import type { MediaIndex } from './media-index';
import { MediaPreview } from './media-preview';
import { MediaRail } from './media-rail';
import { NO_FILTERS } from './media-search';
import { MediaTable } from './media-table';
import { selectionSize, type TrashRow } from './media-targets';
import { MediaToolbar } from './media-toolbar';
import { MediaTrashView } from './media-trash-view';
import { useExplorer } from './use-explorer';
import { useItemActions } from './use-item-actions';
import { useMediaActions } from './use-media-actions';
import { useMediaDrag } from './use-media-drag';
import { useMediaView } from './use-media-view';

type MediaExplorerProps = { client: SupabaseClient; index: MediaIndex; trash: TrashRow[]; refresh: () => void };

/** File explorer over the library: places rail, search, path, list or grid, the chosen file's detail and the tool places. */
export function MediaExplorer({ client, index, trash, refresh }: MediaExplorerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const x = useExplorer(client, index, refresh, listRef);
  const actions = useMediaActions(client, index, refresh);
  const dl = useMediaDownload(client, index);
  const it = useItemActions(client, index, refresh, x, actions, dl.download);
  const [view, setView] = useMediaView();
  const listKey = `${x.listing}:${x.folderId}:${JSON.stringify(x.filters)}`;
  const [paging, setPaging] = useState({ key: listKey, page: 1 });
  const page = paging.key === listKey ? paging.page : 1;
  const setPage = (n: number) => setPaging({ key: listKey, page: n });
  const [pageSize, setPageSize] = useState(50);
  const upload = (picked: PickedFile[]) => enqueueUploads(client, picked, x.folderId);
  const inFolder = x.listing === 'folder'; // search, Starred and Recent have no folder to make or drop into
  const drop = useUploadDrop(upload);
  useEffect(() => onUploadsDone(refresh), [refresh]);
  const drag = useMediaDrag(index, x.folderId, (selection, targetId, copy) =>
    void (copy ? actions.copy : actions.move)(selection, targetId),
  );

  const shown = pageRows(x.rows, page, pageSize);
  const viewProps = {
    ...x.view,
    client,
    rows: shown,
    selected: x.selectedIds,
    renaming: x.renaming,
    actions: it.itemActions,
    onKey: it.onKey,
    drag,
    dragIds: it.ids,
    cutIds: it.cutIds,
    canPaste: it.clip !== null,
    tags: index.tags,
  };
  const heading = x.listing === 'folder' ? (x.path.at(-1)?.name ?? t.allFiles) : x.listing === 'search' ? toolsText.search.label : toolsText.places[x.listing];
  const emptyText = x.listing === 'search' ? toolsText.search.none : x.listing === 'starred' ? toolsText.emptyStarred : toolsText.emptyRecent;

  const list = (
    <section className="card mlib-main" aria-labelledby="mlib-path" data-drop={drop.over ? '' : undefined} {...(inFolder ? drop.handlers : {})}>
      <MediaSearchBar filters={x.filters} tagNames={index.tagNames} resultCount={x.rows.length} onChange={x.setFilters} />
      <div className="card__head mlib-head">
        <h2 id="mlib-path" className={inFolder ? 'sr-only' : undefined}>{heading}</h2>
        {inFolder ? <MediaBreadcrumb path={x.path} onOpen={(id) => x.openFolder(id, x.folderId)} drag={drag} /> : null}
        <MediaToolbar
          inFolder={inFolder}
          view={view}
          onView={setView}
          pasteCount={it.canPasteHere && it.clip ? selectionSize(it.clip.selection) : 0}
          onPaste={() => actions.paste(x.folderId)}
          onNewFolder={() => void x.onNewFolder()}
          onUpload={upload}
        />
      </div>
      {x.selectedIds.size > 1 ? <MediaBulkBar {...it.bulk} /> : null}
      {dl.progress ? <p className="note" role="status">{dl.progress}</p> : null}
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
          inFolder ? <MediaEmpty onNewFolder={() => void x.onNewFolder()} onUpload={upload} /> : <p className="muted">{emptyText}</p>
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

  const preview = x.preview && x.preview.kind === 'asset' ? x.preview : null;
  return (
    <>
      <MediaNoticesView client={client} index={index} trash={trash} onOpenPlace={x.openPlace} />
      <div className="mlib">
        <MediaRail
          index={index}
          currentId={x.path[0]?.id ?? null}
          place={x.place}
          searching={x.listing === 'search'}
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
        ) : x.place === 'activity' ? (
          <MediaActivityView client={client} index={index} />
        ) : (
          <ListDetailLayout
            list={list}
            detailTitle={x.preview?.name}
            onCloseDetail={x.closePreview}
            detail={preview ? (
                <MediaPreview
                  client={client}
                  asset={preview.item}
                  onStep={x.stepPreview}
                  refresh={refresh}
                  onShare={() => it.setSharing({ type: 'asset', id: preview.id, name: preview.name })}
                />
              ) : null}
          />
        )}
        <MediaAskDialogs client={client} index={index} actions={actions} />
        <MediaCommandMenu
          index={index}
          onOpenFolder={(id) => x.openFolder(id)}
          onOpenPlace={x.openPlace}
          onReveal={x.reveal}
          onSearch={(q) => x.setFilters({ ...NO_FILTERS, q })}
          onNewFolder={() => void x.onNewFolder()}
        />
        {it.sharing ? <ShareDialog client={client} target={it.sharing} onClose={() => it.setSharing(null)} /> : null}
        {it.tagging ? <TagDialog client={client} index={index} assetIds={it.tagging} refresh={refresh} onClose={it.closeTags} /> : null}
        <ConfirmDialog
          open={dl.big !== null}
          title={toolsText.zip.bigTitle}
          message={dl.big?.message ?? ''}
          confirmLabel={toolsText.zip.go}
          onConfirm={() => dl.big?.confirm()}
          onCancel={() => dl.big?.cancel()}
        />
      </div>
    </>
  );
}
