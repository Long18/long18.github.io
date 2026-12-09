import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useRef, useState } from 'react';
import { FolderPlus, LayoutGrid, Menu } from 'runeicons-react';

import { ListDetailLayout } from '../../kit/list-detail-layout';
import { ResourceTablePager } from '../../kit/resource-table-pager';
import { pageRows, totalPages } from '../../kit/resource-table-state';
import { mediaLibraryText as t } from '../media-library-text';
import { UploadButton } from '../upload/upload-button';
import type { PickedFile } from '../upload/upload-entries';
import { enqueueUploads, onUploadsDone } from '../upload/upload-store';
import { useUploadDrop } from '../upload/use-upload-drop';
import { MediaBreadcrumb } from './media-breadcrumb';
import { MediaEmpty } from './media-empty';
import { MediaGrid } from './media-grid';
import type { MediaIndex } from './media-index';
import { MediaPreview } from './media-preview';
import { MediaRail } from './media-rail';
import { MediaTable } from './media-table';
import { useExplorer } from './use-explorer';
import { useMediaView } from './use-media-view';

type MediaExplorerProps = { client: SupabaseClient; index: MediaIndex; refresh: () => void };

/** File explorer over the library: places rail, path, list or grid, and the detail of the chosen file. */
export function MediaExplorer({ client, index, refresh }: MediaExplorerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const x = useExplorer(client, index, refresh, listRef);
  const [view, setView] = useMediaView();
  const [paging, setPaging] = useState({ folderId: x.folderId, page: 1 });
  const page = paging.folderId === x.folderId ? paging.page : 1;
  const setPage = (n: number) => setPaging({ folderId: x.folderId, page: n });
  const [pageSize, setPageSize] = useState(50);
  const upload = (picked: PickedFile[]) => enqueueUploads(client, picked, x.folderId);
  const drop = useUploadDrop(upload);
  useEffect(() => onUploadsDone(refresh), [refresh]);

  const totalFiles = [...index.childAssets.values()].reduce((n, list) => n + list.length, 0);
  const shown = pageRows(x.rows, page, pageSize);
  const viewProps = { client, rows: shown, selected: x.selection.ids, renaming: x.renaming, ...x.view };

  const list = (
    <section
      className="card mlib-main"
      aria-labelledby="mlib-path"
      data-drop={drop.over ? '' : undefined}
      {...drop.handlers}
    >
      <div className="card__head mlib-head">
        <h2 id="mlib-path" className="sr-only">
          {x.path.at(-1)?.name ?? t.allFiles}
        </h2>
        <MediaBreadcrumb path={x.path} onOpen={(id) => x.openFolder(id, x.folderId)} />
        <div className="toolbar">
          {x.selection.ids.size > 1 ? <span className="badge">{t.selected(x.selection.ids.size)}</span> : null}
          <div className="seg" role="group" aria-label={t.viewLabel}>
            <button type="button" aria-pressed={view === 'table'} aria-label={t.viewTable} onClick={() => setView('table')}>
              <Menu size={14} aria-hidden />
            </button>
            <button type="button" aria-pressed={view === 'grid'} aria-label={t.viewGrid} onClick={() => setView('grid')}>
              <LayoutGrid size={14} aria-hidden />
            </button>
          </div>
          <button type="button" className="btn btn--sm" onClick={() => void x.onNewFolder()}>
            <FolderPlus size={14} aria-hidden /> {t.newFolder}
          </button>
          <UploadButton onFiles={upload} />
        </div>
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
      <MediaRail index={index} currentId={x.path[0]?.id ?? null} totalFiles={totalFiles} onOpen={(id) => x.openFolder(id)} />
      <ListDetailLayout
        list={list}
        detailTitle={x.preview?.name}
        onCloseDetail={x.closePreview}
        detail={x.preview && x.preview.kind === 'asset' ? <MediaPreview client={client} asset={x.preview.item} onStep={x.stepPreview} /> : null}
      />
    </div>
  );
}
