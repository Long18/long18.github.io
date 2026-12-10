import type { SupabaseClient } from '@supabase/supabase-js';
import { useState } from 'react';

import { showToast } from '../../kit/toast-store';
import { copyItems } from '../data/media-copy';
import { MediaError } from '../data/media-error';
import { moveItems, restoreItems, trashItems, usageFor } from '../data/media-rpc';
import type { ConflictMode, MediaSelection, MediaUsage, MoveResult } from '../data/media-types';
import { mediaLibraryText as m } from '../media-library-text';
import { setMediaClip, useMediaClipboard } from './media-clipboard';
import type { MediaIndex } from './media-index';
import { undoGroups } from './media-targets';

const t = m.actions;

/** A question the owner must answer before an action goes on. */
export type MediaAsk =
  | { kind: 'conflict'; name: string; answer: (mode: ConflictMode | null) => void }
  | { kind: 'used'; selection: MediaSelection; usage: MediaUsage[] }
  | { kind: 'pick'; mode: 'move' | 'copy'; selection: MediaSelection; sourceId: string | null }
  | null;

const fail = (error: unknown) =>
  showToast({ tone: 'bad', message: m.errors[error instanceof MediaError ? error.code : 'unknown'] });

/** Move, copy, trash and paste, with the name-clash question, the in-use warning and Undo. */
export function useMediaActions(client: SupabaseClient, index: MediaIndex, refresh: () => void) {
  const [ask, setAsk] = useState<MediaAsk>(null);
  const folderName = (id: string | null) => (id ? (index.folders.get(id)?.name ?? m.allFiles) : m.allFiles);

  // Try without a mode; on a clash ask once and run again with the answer for every clashing item.
  const withConflict = async (attempt: (mode: ConflictMode | null) => Promise<void>) => {
    try {
      await attempt(null);
    } catch (error) {
      if (!(error instanceof MediaError && error.code === 'name_conflict')) return fail(error);
      setAsk({
        kind: 'conflict',
        name: error.detail ?? '',
        answer: (mode) => {
          setAsk(null);
          if (mode) attempt(mode).catch(fail);
        },
      });
    }
  };

  const undoMove = async (moved: MoveResult['moved']) => {
    try {
      // keep_both: something may have taken the old name meanwhile.
      for (const group of undoGroups(moved)) await moveItems(client, group.selection, group.targetId, 'keep_both');
      refresh();
      showToast({ message: t.moveUndone });
    } catch (error) {
      fail(error);
    }
  };

  const move = (selection: MediaSelection, targetId: string | null, onMoved?: () => void) =>
    withConflict(async (mode) => {
      const result = await moveItems(client, selection, targetId, mode);
      onMoved?.();
      refresh();
      if (!result.moved.length) return showToast({ message: t.nothingMoved });
      showToast({
        message: t.moved(result.moved.length, folderName(targetId)),
        action: { label: t.undo, run: () => void undoMove(result.moved) },
      });
    });

  const copy = (selection: MediaSelection, targetId: string | null) =>
    withConflict(async (mode) => {
      const result = await copyItems(client, selection, targetId, mode);
      refresh();
      showToast({ message: t.copied(result.copied, result.failed), tone: result.failed ? 'bad' : undefined });
    });

  // Duplicate is a copy into the item's own folder, so the names always clash: keep both.
  const duplicate = (selection: MediaSelection, targetId: string | null) =>
    copyItems(client, selection, targetId, 'keep_both').then((result) => {
      refresh();
      showToast({ message: t.copied(result.copied, result.failed), tone: result.failed ? 'bad' : undefined });
    }, fail);

  const trash = async (selection: MediaSelection, confirmed = false) => {
    try {
      if (!confirmed) {
        const usage = await usageFor(client, selection);
        if (usage.length) return setAsk({ kind: 'used', selection, usage });
      }
      setAsk(null);
      const count = await trashItems(client, selection);
      refresh();
      // Each item trashed here is its own trash root, so restoring the ids puts back exactly this action.
      const roots = [...selection.folderIds, ...selection.assetIds];
      showToast({
        message: t.trashed(count),
        action: {
          label: t.undo,
          run: () =>
            void restoreItems(client, roots)
              .then((n) => {
                refresh();
                showToast({ message: t.restored(n) });
              })
              .catch(fail),
        },
      });
    } catch (error) {
      fail(error);
    }
  };

  const paste = (targetId: string | null) => {
    const clip = useMediaClipboard.getState().clip;
    if (!clip) return;
    if (clip.mode === 'cut') {
      // The cut stays on the clipboard until the move works, so a cancelled clash or an error loses nothing.
      void move(clip.selection, targetId, () => setMediaClip(null));
    } else {
      void copy(clip.selection, targetId);
    }
  };

  return {
    ask,
    dismiss: () => setAsk(null),
    move,
    copy,
    duplicate,
    trash,
    paste,
    cut: (selection: MediaSelection, sourceId: string | null) => setMediaClip({ mode: 'cut', selection, sourceId }),
    copyToClipboard: (selection: MediaSelection, sourceId: string | null) =>
      setMediaClip({ mode: 'copy', selection, sourceId }),
    pick: (mode: 'move' | 'copy', selection: MediaSelection, sourceId: string | null) =>
      setAsk({ kind: 'pick', mode, selection, sourceId }),
  };
}
