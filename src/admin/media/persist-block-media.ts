import type { SupabaseClient } from '@supabase/supabase-js';

import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { persistSlotMedia } from '../projects/project-form-media-save';
import { blockMediaRows } from './block-media-row';

const MEDIA_KINDS = new Set<ProjectBlockRow['kind']>(['media', 'gallery', 'embed']);

function rowHasMedia(row: ProjectMediaRow): boolean {
  return Boolean(row.path?.trim() || row.url?.trim());
}

export async function persistProjectBlockMedia(input: {
  client: SupabaseClient | null;
  projectId: string;
  draftBlocks: ProjectBlockRow[];
  savedMedia: ProjectMediaRow[];
  blockIdMap: Map<string, string>;
  statesByBlockId: Record<string, SlotMediaState[]>;
  createRow: (values: ProjectMediaRow) => Promise<void>;
  updateRow: (values: ProjectMediaRow) => Promise<void>;
  deleteRow: (id: string) => Promise<void>;
}): Promise<string | null> {
  const {
    client,
    projectId,
    draftBlocks,
    savedMedia,
    blockIdMap,
    statesByBlockId,
    createRow,
    updateRow,
    deleteRow,
  } = input;

  const resolvedBlockIds = new Set(
    draftBlocks
      .filter((b) => MEDIA_KINDS.has(b.kind))
      .map((b) => blockIdMap.get(b.id) ?? b.id),
  );

  for (const row of savedMedia) {
    if (row.slot !== 'block' || !row.block_id) continue;
    if (!resolvedBlockIds.has(row.block_id)) {
      await deleteRow(row.id);
    }
  }

  for (const block of draftBlocks) {
    if (!MEDIA_KINDS.has(block.kind)) continue;
    const blockId = blockIdMap.get(block.id) ?? block.id;
    const states =
      statesByBlockId[block.id] ??
      blockMediaRows(savedMedia, projectId, blockId).map((row) => ({
        row,
        pending: {},
        saved: row,
      }));

    const savedForBlock = blockMediaRows(savedMedia, projectId, blockId);
    const keptIds = new Set<string>();

    for (const state of states) {
      const row = { ...state.row, block_id: blockId, slot: 'block' as const };
      const err = await persistSlotMedia(client, { ...state, row }, createRow, updateRow);
      if (err) return err;
      if (state.saved) keptIds.add(state.saved.id);
      else if (rowHasMedia(row)) {
        keptIds.add(row.id);
      }
    }

    for (const saved of savedForBlock) {
      if (!keptIds.has(saved.id)) {
        await deleteRow(saved.id);
      }
    }
  }

  return null;
}