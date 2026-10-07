import type { ProjectMediaRow, ProjectMediaSlot } from '../../../../content/schema';
import type { SlotMediaState } from '../../project-form-media-slot';

function rowHasMedia(row: ProjectMediaRow): boolean {
  return Boolean(row.path?.trim() || row.url?.trim());
}

function slotRow(state: SlotMediaState, slot: ProjectMediaSlot, projectId: string): ProjectMediaRow | null {
  if (state.pending.cleared) return null;
  if (!rowHasMedia(state.row) && !state.pending.file?.file) return null;
  const url =
    state.row.url?.trim() ||
    (state.pending.file?.file ? URL.createObjectURL(state.pending.file.file) : null);
  return { ...state.row, slot, project_id: projectId, url: url ?? state.row.url };
}

export function mergePreviewMedia(
  saved: ProjectMediaRow[],
  projectId: string,
  slots: Partial<Record<ProjectMediaSlot, SlotMediaState>> | undefined,
  blockStates: Record<string, SlotMediaState[]> | undefined,
): ProjectMediaRow[] {
  const others = saved.filter((m) => m.project_id !== projectId);
  let own = saved.filter((m) => m.project_id === projectId);

  for (const slot of ['cover', 'hero'] as const) {
    const state = slots?.[slot];
    own = own.filter((m) => m.slot !== slot);
    if (!state) continue;
    const row = slotRow(state, slot, projectId);
    if (row) own.push(row);
  }

  if (blockStates) {
    for (const [blockId, states] of Object.entries(blockStates)) {
      own = own.filter((m) => !(m.slot === 'block' && m.block_id === blockId));
      for (const state of states) {
        if (state.pending.cleared) continue;
        if (!rowHasMedia(state.row) && !state.pending.file?.file) continue;
        const url =
          state.row.url?.trim() ||
          (state.pending.file?.file ? URL.createObjectURL(state.pending.file.file) : null);
        own.push({ ...state.row, slot: 'block', project_id: projectId, block_id: blockId, url: url ?? state.row.url });
      }
    }
  }

  return [...others, ...own];
}