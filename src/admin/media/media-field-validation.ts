import type { ProjectMediaRow } from '../../content/schema';

import { isAllowedEmbedUrl } from './embed-hosts';
import type { MediaSizeCheck } from './media-limits';
import { mediaSizeCheck, posterSizeCheck } from './media-limits';

export type FieldIssueLevel = 'ok' | 'error' | 'missing';

export type MediaFieldValidation = {
  altEn: FieldIssueLevel;
  altVi: FieldIssueLevel;
  poster: FieldIssueLevel;
  playback: FieldIssueLevel;
  embedHost: FieldIssueLevel;
  fileSize: MediaSizeCheck['level'];
  posterSize: MediaSizeCheck['level'];
};

export function mediaFieldValidation(
  row: ProjectMediaRow,
  opts?: { fileBytes?: number; posterBytes?: number },
): MediaFieldValidation {
  const altEn = row.alt?.en.trim() ? 'ok' : 'error';
  const altVi = row.alt?.vi?.trim() ? 'ok' : 'missing';
  const needsPoster = row.kind === 'video' || row.kind === 'animation';
  const poster = needsPoster && !row.poster_path?.trim() ? 'error' : 'ok';
  const playback = row.kind === 'video' && !row.playback ? 'error' : 'ok';
  const embedHost =
    row.kind === 'embed' && row.url && !isAllowedEmbedUrl(row.url) ? 'error' : 'ok';

  let fileSize: MediaSizeCheck['level'] = 'ok';
  if (opts?.fileBytes != null && row.kind !== 'embed') {
    fileSize = mediaSizeCheck(row.kind, opts.fileBytes).level;
  }
  let posterSize: MediaSizeCheck['level'] = 'ok';
  if (opts?.posterBytes != null) {
    posterSize = posterSizeCheck(opts.posterBytes).level;
  }

  return { altEn, altVi, poster, playback, embedHost, fileSize, posterSize };
}