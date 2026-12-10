import type { SupabaseClient } from '@supabase/supabase-js';
import { useMemo, useState, type KeyboardEvent } from 'react';

import { showToast } from '../../kit/toast-store';
import { MediaError } from '../data/media-error';
import { starItems } from '../data/media-marks-rpc';
import type { ShareTarget } from '../data/media-share-rpc';
import type { MediaSelection } from '../data/media-types';
import { mediaLibraryText } from '../media-library-text';
import { toolsText } from '../tools/tools-text';
import { useMediaClipboard } from './media-clipboard';
import type { MediaIndex, MediaRow } from './media-index';
import type { MediaItemActions } from './media-item-menu';
import { explorerKeyAction } from './media-keys';
import { canDropInto, selectionOf, targetIds } from './media-targets';
import type { useExplorer } from './use-explorer';
import type { useMediaActions } from './use-media-actions';

type Explorer = ReturnType<typeof useExplorer>;
type Actions = ReturnType<typeof useMediaActions>;

const parentOf = (row: MediaRow) => (row.kind === 'folder' ? row.item.parent_id : row.item.folder_id);

/** What each item (its menu, its keys) and the bulk bar can do, all acting on the selection that holds the item. */
export function useItemActions(
  client: SupabaseClient,
  index: MediaIndex,
  refresh: () => void,
  x: Explorer,
  actions: Actions,
  download: (selection: MediaSelection) => void,
) {
  const clip = useMediaClipboard((s) => s.clip);
  const [sharing, setSharing] = useState<ShareTarget | null>(null);
  const [tagging, setTagging] = useState<string[] | null>(null);
  const ids = (row: MediaRow) => targetIds(row, x.selectedIds);
  const sel = (row: MediaRow) => selectionOf(ids(row), index);
  const canPasteHere =
    clip !== null && canDropInto(index, clip.selection.folderIds, x.folderId, clip.sourceId, clip.mode === 'copy');
  const cutIds = useMemo(
    () => new Set(clip?.mode === 'cut' ? [...clip.selection.folderIds, ...clip.selection.assetIds] : []),
    [clip],
  );
  const allStarred = (s: MediaSelection) =>
    s.folderIds.every((id) => index.folders.get(id)?.starred_at) &&
    x.rows.filter((r) => s.assetIds.includes(r.id)).every((r) => r.item.starred_at);
  const star = (s: MediaSelection) => {
    const on = !allStarred(s);
    starItems(client, s, on).then(
      (n) => {
        refresh();
        showToast({ message: toolsText.starred(n, on) });
      },
      (error: unknown) =>
        showToast({ message: mediaLibraryText.errors[error instanceof MediaError ? error.code : 'unknown'], tone: 'bad' }),
    );
  };

  const itemActions: MediaItemActions = {
    ...x.view.actions,
    onCut: (row) => actions.cut(sel(row), x.folderId),
    onCopy: (row) => actions.copyToClipboard(sel(row), x.folderId),
    onPasteInto: (row) => {
      if (clip && canDropInto(index, clip.selection.folderIds, row.id, clip.sourceId, clip.mode === 'copy')) actions.paste(row.id);
    },
    onMoveTo: (row) => actions.pick('move', sel(row), x.folderId),
    onCopyTo: (row) => actions.pick('copy', sel(row), x.folderId),
    onTrash: (row) => void actions.trash(sel(row)),
    onShare: (row) => setSharing({ type: row.kind, id: row.id, name: row.name }),
    onStar: (row) => star(sel(row)),
    onTags: (row) => setTagging(sel(row).assetIds),
    onDownload: (row) => download(sel(row)),
    onDuplicate: (row) => void actions.duplicate(sel(row), parentOf(row)),
  };

  const onKey = (row: MediaRow, e: KeyboardEvent) => {
    // Space on the checkbox or Enter on "Used in" belong to that control, not to the row.
    if (e.target !== e.currentTarget) return;
    const action = explorerKeyAction(e);
    const byKey = {
      cut: itemActions.onCut,
      copy: itemActions.onCopy,
      trash: itemActions.onTrash,
      duplicate: itemActions.onDuplicate,
      star: itemActions.onStar,
    } as const;
    if (action && action in byKey) {
      e.preventDefault();
      byKey[action as keyof typeof byKey](row);
    } else if (action === 'paste') {
      e.preventDefault();
      if (canPasteHere) actions.paste(x.folderId);
    } else {
      x.view.onKey(row, e);
    }
  };

  const selected = selectionOf([...x.selectedIds], index);
  const bulk = {
    count: x.selectedIds.size,
    allStarred: allStarred(selected),
    onClear: x.clearSelection,
    onMoveTo: () => actions.pick('move', selected, x.folderId),
    onCopyTo: () => actions.pick('copy', selected, x.folderId),
    onStar: () => star(selected),
    onTags: () => setTagging(selected.assetIds),
    onDownload: () => download(selected),
    onTrash: () => void actions.trash(selected),
  };

  return { clip, ids, canPasteHere, cutIds, itemActions, onKey, bulk, sharing, setSharing, tagging, closeTags: () => setTagging(null) };
}
