import { useCallback, useState, type MutableRefObject } from 'react';

import type { ProjectMediaSlot } from '../../../../content/schema';
import type { PageRowsDraft } from '../../../sections/page-rows-save';
import type { SlotMediaState } from '../../project-form-media-slot';

export function useProjectPreviewDraftState(
  pageDraftRef: MutableRefObject<PageRowsDraft | null>,
  mediaSlotsRef: MutableRefObject<Partial<Record<ProjectMediaSlot, SlotMediaState>>>,
  blockHandlers: {
    onBlockMediaState: (blockId: string, states: SlotMediaState[]) => void;
    onBlockMediaClear: (blockId: string) => void;
  },
  onDirty: () => void,
) {
  const [pageDraft, setPageDraft] = useState<PageRowsDraft | null>(null);
  const [mediaSlots, setMediaSlots] = useState<Partial<Record<ProjectMediaSlot, SlotMediaState>>>({});
  const [blockMedia, setBlockMedia] = useState<Record<string, SlotMediaState[]>>({});

  const onPageDraft = useCallback(
    (next: PageRowsDraft) => {
      pageDraftRef.current = next;
      setPageDraft(next);
      onDirty();
    },
    [onDirty, pageDraftRef],
  );

  const onMediaState = useCallback(
    (slot: ProjectMediaSlot, state: SlotMediaState) => {
      mediaSlotsRef.current[slot] = state;
      setMediaSlots((prev) => ({ ...prev, [slot]: state }));
      onDirty();
    },
    [mediaSlotsRef, onDirty],
  );

  const onBlockMediaDirty = useCallback(
    (blockId: string, states: SlotMediaState[]) => {
      blockHandlers.onBlockMediaState(blockId, states);
      setBlockMedia((prev) => ({ ...prev, [blockId]: states }));
      onDirty();
    },
    [blockHandlers, onDirty],
  );

  const onBlockMediaClearDirty = useCallback(
    (blockId: string) => {
      blockHandlers.onBlockMediaClear(blockId);
      setBlockMedia((prev) => {
        const next = { ...prev };
        delete next[blockId];
        return next;
      });
      onDirty();
    },
    [blockHandlers, onDirty],
  );

  const resetPreviewDraft = useCallback(() => {
    setPageDraft(null);
    setMediaSlots({});
    setBlockMedia({});
  }, []);

  return {
    pageDraft,
    mediaSlots,
    blockMedia,
    onPageDraft,
    onMediaState,
    onBlockMediaDirty,
    onBlockMediaClearDirty,
    resetPreviewDraft,
  };
}