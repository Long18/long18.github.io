import type { ProjectMediaRow } from '../../content/schema';

export type MediaPendingFile = {
  file: File;
  posterFile?: File;
};

export type MediaFieldPending = {
  file?: MediaPendingFile;
  cleared?: boolean;
};

export function mediaRowIsEmpty(row: ProjectMediaRow | null): boolean {
  if (!row) return true;
  return !row.path?.trim() && !row.url?.trim();
}