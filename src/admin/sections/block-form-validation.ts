import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import { isAllowedEmbedUrl } from '../media/embed-hosts';
import { mediaFieldValidation } from '../media/media-field-validation';

export const NAMED_GALLERY_SPEEDS = [
  'still',
  'slow',
  'medium',
  'fast',
  'counter',
] as const satisfies ReadonlyArray<ProjectMediaRow['speed']>;

export function isValidGallerySpeed(speed: ProjectMediaRow['speed']): boolean {
  return speed === 'auto' || (NAMED_GALLERY_SPEEDS as readonly string[]).includes(speed);
}

export function embedBlockFieldErrors(row: ProjectMediaRow | null): string[] {
  if (!row?.url?.trim()) return ['embedUrl'];
  if (!isAllowedEmbedUrl(row.url)) return ['embedHost'];
  const v = mediaFieldValidation(row);
  const out: string[] = [];
  if (v.altEn === 'error') out.push('altEn');
  if (v.embedHost === 'error') out.push('embedHost');
  return out;
}

export function mediaBlockFieldErrors(row: ProjectMediaRow | null): string[] {
  if (!row?.path?.trim() && !row?.url?.trim()) return ['mediaEmpty'];
  const v = mediaFieldValidation(row);
  const out: string[] = [];
  if (v.altEn === 'error') out.push('altEn');
  if (v.poster === 'error') out.push('poster');
  if (v.playback === 'error') out.push('playback');
  return out;
}

export function galleryBlockFieldErrors(
  block: ProjectBlockRow,
  rows: ProjectMediaRow[],
): string[] {
  const out: string[] = [];
  if (rows.length < 2) out.push('galleryCount');
  if (block.motion != null && block.motion !== 'drift' && block.motion !== 'none') {
    out.push('motion');
  }
  for (const row of rows) {
    out.push(...mediaBlockFieldErrors(row));
    if (!isValidGallerySpeed(row.speed)) out.push('speed');
  }
  return out;
}