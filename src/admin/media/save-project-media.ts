import type { SupabaseClient } from '@supabase/supabase-js';

import type { ProjectMediaRow } from '../../content/schema';
import { projectUploader, type ProjectUploader } from '../media-library/data/library-upload';
import { MediaError } from '../media-library/data/media-error';
import { mediaLibraryText } from '../media-library/media-library-text';
import { kindFromMime } from './media-kind';
import type { MediaFieldPending } from './media-pending-file';

/**
 * Put a field's dropped file into the Media Library (Projects/<slug>) and point the row at it.
 * Removing or replacing media never deletes a file: the library owns files, and its Trash deletes them.
 */
export async function applyMediaPendingUpload(
  client: SupabaseClient,
  row: ProjectMediaRow,
  pending: MediaFieldPending | undefined,
  upload: ProjectUploader = projectUploader(client),
): Promise<{ row: ProjectMediaRow; error: string | null }> {
  if (!pending?.file && !pending?.cleared) {
    return { row, error: null };
  }

  if (pending.cleared) {
    return {
      row: { ...row, kind: 'image', path: null, url: null, poster_path: null, playback: null, width: null, height: null },
      error: null,
    };
  }

  const { file: mediaFile, posterFile } = pending.file!;
  const kind = kindFromMime(mediaFile.type, { animated: mediaFile.type === 'image/gif' });
  if (!kind) {
    return { row, error: mediaLibraryText.errors.type_not_allowed };
  }

  try {
    const media = await upload(mediaFile, row.project_id);
    // An animation is its own poster; a video's poster is a library file of its own.
    const poster =
      posterFile && posterFile !== mediaFile
        ? (await upload(posterFile, row.project_id)).url
        : kind === 'animation'
          ? media.url
          : row.poster_path;
    return {
      row: {
        ...row,
        kind,
        path: media.url,
        url: null,
        poster_path: poster,
        playback: kind === 'video' ? (row.playback ?? 'loop') : null,
        width: row.width ?? media.width,
        height: row.height ?? media.height,
      },
      error: null,
    };
  } catch (error) {
    return { row, error: mediaLibraryText.errors[error instanceof MediaError ? error.code : 'unknown'] };
  }
}
