import type { SupabaseClient } from '@supabase/supabase-js';

import type { ProjectMediaRow } from '../../content/schema';
import { applyMediaPendingUpload } from '../media/save-project-media';
import type { SlotMediaState } from './project-form-media-slot';

function rowHasMedia(row: ProjectMediaRow): boolean {
  return Boolean(row.path?.trim() || row.url?.trim());
}

export async function persistProjectCoverHeroMedia(
  client: SupabaseClient | null,
  slots: Partial<Record<ProjectMediaRow['slot'], SlotMediaState>>,
  createRow: (values: ProjectMediaRow) => Promise<void>,
  updateRow: (values: ProjectMediaRow) => Promise<void>,
): Promise<string | null> {
  for (const slot of ['cover', 'hero'] as const) {
    const state = slots[slot];
    if (!state) continue;
    const err = await persistSlotMedia(client, state, createRow, updateRow);
    if (err) return err;
  }
  return null;
}

export async function persistSlotMedia(
  client: SupabaseClient | null,
  state: SlotMediaState,
  createRow: (values: ProjectMediaRow) => Promise<void>,
  updateRow: (values: ProjectMediaRow) => Promise<void>,
): Promise<string | null> {
  if (!client) return 'Supabase client missing';

  const needsUpload = Boolean(state.pending.file || state.pending.cleared);
  let row = state.row;

  if (needsUpload) {
    const { row: uploaded, error: uploadError } = await applyMediaPendingUpload(
      client,
      state.row,
      state.pending,
      state.saved,
    );
    if (uploadError) return uploadError;
    row = uploaded;
  }

  const isNew = !state.saved || state.saved.id.startsWith('draft-');
  if (isNew && !rowHasMedia(row) && !needsUpload) return null;

  const payload = isNew
    ? { ...row, id: crypto.randomUUID() }
    : { ...row, id: state.saved!.id };

  if (isNew) {
    if (!rowHasMedia(row)) return null;
    await createRow(payload);
  } else {
    await updateRow(payload);
  }
  return null;
}