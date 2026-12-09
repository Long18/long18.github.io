import type { SupabaseClient } from '@supabase/supabase-js';

import type { ProjectMediaRow } from '../../content/schema';
import { fileExtensionForMime, kindFromMime } from './media-kind';
import { buildMediaObjectPath, buildPosterObjectPath, newMediaRandomId } from './media-path';
import type { MediaFieldPending } from './media-pending-file';
import {
  collectObsoletePaths,
  deleteStorageObjects,
  uploadToMediaBucket,
} from './upload-media';

export async function applyMediaPendingUpload(
  client: SupabaseClient,
  row: ProjectMediaRow,
  pending: MediaFieldPending | undefined,
  previous: ProjectMediaRow | null,
): Promise<{ row: ProjectMediaRow; error: string | null }> {
  if (!pending?.file && !pending?.cleared) {
    return { row, error: null };
  }

  if (pending.cleared) {
    const cleanup = collectObsoletePaths(
      { path: previous?.path ?? null, poster_path: previous?.poster_path ?? null },
      { path: null, poster_path: null },
    );
    const delErr = await deleteStorageObjects(client, cleanup.paths);
    if (delErr) return { row, error: delErr };
    return {
      row: {
        ...row,
        kind: 'image',
        path: null,
        url: null,
        poster_path: null,
        playback: null,
        width: null,
        height: null,
      },
      error: null,
    };
  }

  const { file: mediaFile, posterFile } = pending.file!;
  const kind = kindFromMime(mediaFile.type, {
    animated: mediaFile.type === 'image/gif',
  });
  if (!kind) {
    return { row, error: 'unsupported file type' };
  }

  const ext = fileExtensionForMime(mediaFile.type);
  const objectPath = buildMediaObjectPath({
    projectId: row.project_id,
    slot: row.slot,
    randomId: newMediaRandomId(),
    ext,
  });

  const uploadErr = await uploadToMediaBucket(client, objectPath, mediaFile);
  if (uploadErr) return { row, error: uploadErr };

  let posterPath = row.poster_path;
  if (posterFile) {
    posterPath = buildPosterObjectPath(objectPath);
    const posterErr = await uploadToMediaBucket(client, posterPath, posterFile);
    if (posterErr) return { row, error: posterErr };
  } else if (kind === 'animation') {
    posterPath = objectPath;
  }

  // Rows store public URLs (the snapshot and site use them as-is), not bucket keys.
  const publicUrl = (key: string | null) =>
    key && !/^https?:/.test(key) ? client.storage.from('media').getPublicUrl(key).data.publicUrl : key;
  const nextRow: ProjectMediaRow = {
    ...row,
    kind,
    path: publicUrl(objectPath),
    url: null,
    poster_path: publicUrl(posterPath),
    playback: kind === 'video' ? row.playback ?? 'loop' : null,
    width: row.width,
    height: row.height,
  };

  if (previous) {
    const cleanup = collectObsoletePaths(
      { path: previous.path, poster_path: previous.poster_path },
      { path: nextRow.path, poster_path: nextRow.poster_path },
    );
    await deleteStorageObjects(client, cleanup.paths);
  }

  return { row: nextRow, error: null };
}