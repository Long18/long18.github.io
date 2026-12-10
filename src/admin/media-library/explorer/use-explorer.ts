import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import { useSearchParams } from 'react-router';

import { nextSort, type ColumnSort } from '../../kit/resource-table-state';
import { MediaError } from '../data/media-error';
import { createFolder, renameItem } from '../data/media-rpc';
import { mediaLibraryText as t } from '../media-library-text';
import { folderPath, rowsIn, type MediaIndex, type MediaRow } from './media-index';
import { explorerKeyAction } from './media-keys';
import { emptySelection, selectAll, selectWithPointer, type Selection } from './media-selection';
import { NO_FILTERS, filtersActive, filtersFrom, recentRows, searchRows, starredRows, withFilters, type MediaFilters } from './media-search';
import { sortRows } from './media-sort';

type Renaming = { id: string; error: string | null; attempt: number } | null;

/** A place beside the folders (`?place=`): lists of files (starred, recent) or views of their own. */
export type MediaPlace = 'starred' | 'recent' | 'trash' | 'health' | 'shares' | 'activity' | null;
const PLACES = new Set(['starred', 'recent', 'trash', 'health', 'shares', 'activity']);

/** State and actions of the explorer: current folder (in the URL), sort, selection, rename, preview and focus. */
export function useExplorer(
  client: SupabaseClient,
  index: MediaIndex,
  refresh: () => void,
  listRef: RefObject<HTMLDivElement | null>,
) {
  const [params, setParams] = useSearchParams();
  const raw = params.get('folder');
  const rawPlace = params.get('place');
  const place = (rawPlace && PLACES.has(rawPlace) ? rawPlace : null) as MediaPlace;
  const query = params.toString();
  const filters = useMemo(() => filtersFrom(new URLSearchParams(query)), [query]);
  const searching = filtersActive(filters);
  // What the list shows: a search across the library, a place that lists files, or one folder.
  const listing: 'search' | 'starred' | 'recent' | 'folder' = searching ? 'search' : place === 'starred' || place === 'recent' ? place : 'folder';
  const folderId = raw && index.folders.has(raw) ? raw : null;
  const [sort, setSort] = useState<ColumnSort>(null);
  // ?asset= (from "Show in library") selects and focuses that file on arrival.
  const [arrivedAt] = useState(() => params.get('asset'));
  const [selection, setSelection] = useState<Selection>(() =>
    arrivedAt ? { ids: new Set([arrivedAt]), anchor: arrivedAt } : emptySelection,
  );
  const [renaming, setRenaming] = useState<Renaming>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const focusAfter = useRef<string | 'first' | null>(arrivedAt);

  const rows = useMemo(() => {
    if (listing === 'starred' || listing === 'recent') {
      const listed = listing === 'starred' ? starredRows(index) : recentRows(index);
      return sort ? sortRows(listed, sort) : listed; // their own order until a column is sorted
    }
    return sortRows(listing === 'search' ? searchRows(index, filters) : rowsIn(index, folderId), sort);
  }, [index, folderId, sort, listing, filters]);
  const order = useMemo(() => rows.map((r) => r.id), [rows]);
  const path = useMemo(() => folderPath(index, folderId), [index, folderId]);
  const files = useMemo(() => rows.filter((r) => r.kind === 'asset'), [rows]);
  const preview = files.find((r) => r.id === previewId) ?? null;

  const focusRow = useCallback(
    (id: string) => listRef.current?.querySelector<HTMLElement>(`[data-media-id="${CSS.escape(id)}"]`)?.focus(),
    [listRef],
  );

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    const id = target === 'first' ? order[0] : target;
    if (id) focusRow(id);
  }, [order, focusRow]);

  const openFolder = useCallback(
    (id: string | null, cameFrom: string | null = null) => {
      const next = new URLSearchParams(params);
      if (id) next.set('folder', id);
      else next.delete('folder');
      next.delete('place');
      setParams(withFilters(next, NO_FILTERS));
      setSelection(emptySelection);
      setPreviewId(null);
      setRenaming(null);
      focusAfter.current = cameFrom ?? 'first';
    },
    [params, setParams],
  );

  // Open a file's folder with the file chosen and in the detail (command menu, search results).
  const reveal = (asset: { id: string; folder_id: string | null }) => {
    openFolder(asset.folder_id, asset.id);
    setSelection({ ids: new Set([asset.id]), anchor: asset.id });
    setPreviewId(asset.id);
  };

  const goUp = () => {
    if (path.length) openFolder(path.length > 1 ? path[path.length - 2].id : null, folderId);
  };

  const onOpen = (row: MediaRow) => (row.kind === 'folder' ? openFolder(row.id) : setPreviewId(row.id));
  const onPreview = (row: MediaRow) => row.kind === 'asset' && setPreviewId(row.id);
  const onRename = (row: MediaRow) => setRenaming({ id: row.id, error: null, attempt: 0 });

  const onRenameCommit = async (row: MediaRow, name: string) => {
    try {
      await renameItem(client, row.kind, row.id, name);
      setRenaming(null);
      focusAfter.current = row.id;
      refresh();
    } catch (error) {
      const code = error instanceof MediaError ? error.code : 'unknown';
      setRenaming({ id: row.id, error: t.errors[code], attempt: (renaming?.attempt ?? 0) + 1 });
    }
  };

  const onNewFolder = async () => {
    try {
      const created = await createFolder(client, folderId, t.untitledFolder);
      setRenaming({ id: created.id, error: null, attempt: 0 });
      refresh();
    } catch (error) {
      setActionError(t.errors[error instanceof MediaError ? error.code : 'unknown']);
    }
  };

  const onPointerSelect = (row: MediaRow, e: MouseEvent) =>
    setSelection((s) => selectWithPointer(s, order, row.id, { shift: e.shiftKey, toggle: e.metaKey || e.ctrlKey }));
  const onToggle = (row: MediaRow) =>
    setSelection((s) => selectWithPointer(s, order, row.id, { shift: false, toggle: true }));
  const allSelected = order.length > 0 && order.every((id) => selection.ids.has(id));
  // Items moved or trashed away leave the selection with the reload.
  const selectedIds = useMemo(() => new Set(order.filter((id) => selection.ids.has(id))), [order, selection]);

  const openPlace = (next: Exclude<MediaPlace, null>) => {
    setParams(new URLSearchParams({ place: next }));
    setSelection(emptySelection);
    setPreviewId(null);
  };
  const onToggleAll = () => setSelection(allSelected ? emptySelection : selectAll(order));

  const onKey = (row: MediaRow, e: KeyboardEvent) => {
    const action = explorerKeyAction(e);
    if (!action) return;
    e.preventDefault();
    const at = order.indexOf(row.id);
    if (action === 'open') onOpen(row);
    else if (action === 'rename') onRename(row);
    else if (action === 'preview') onPreview(row);
    else if (action === 'up') goUp();
    else if (action === 'select-all') setSelection(selectAll(order));
    else {
      const next = order[at + (action === 'next' ? 1 : -1)];
      if (next) focusRow(next);
    }
  };

  const stepPreview = useCallback(
    (delta: -1 | 1) => {
      if (!files.length) return;
      const at = files.findIndex((r) => r.id === previewId);
      setPreviewId(files[(at + delta + files.length) % files.length].id);
    },
    [files, previewId],
  );

  return {
    folderId,
    path,
    rows,
    sort,
    onSort: (columnId: string) => setSort((s) => nextSort(s, columnId)),
    selectedIds,
    allSelected,
    clearSelection: () => setSelection(emptySelection),
    place,
    openPlace,
    listing,
    filters,
    setFilters: (next: MediaFilters) => setParams(withFilters(params, next), { replace: true }),
    renaming,
    preview,
    actionError,
    openFolder,
    reveal,
    closePreview: () => setPreviewId(null),
    stepPreview,
    onNewFolder,
    view: {
      actions: { onOpen, onPreview, onRename },
      onPointerSelect,
      onToggle,
      onToggleAll,
      onKey,
      onRenameCommit,
      onRenameCancel: () => setRenaming(null),
    },
  };
}
