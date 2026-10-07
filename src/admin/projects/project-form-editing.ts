import type { PageRowsDraft } from '../sections/page-rows-save';
import type { ProjectMediaSlot, ProjectRow } from '../../content/schema';
import type { SlotMediaState } from './project-form-media-slot';

export function projectRowDirty(saved: ProjectRow | null, draft: ProjectRow | null): boolean {
  if (!saved || !draft) return false;
  return JSON.stringify(saved) !== JSON.stringify(draft);
}

export function clearPendingMediaRefs(input: {
  mediaSlotsRef: { current: Partial<Record<ProjectMediaSlot, SlotMediaState>> };
  pageDraftRef: { current: PageRowsDraft | null };
  blockMediaRef: { current: Record<string, SlotMediaState[]> };
}): void {
  input.mediaSlotsRef.current = {};
  input.pageDraftRef.current = null;
  input.blockMediaRef.current = {};
}