import type { SupabaseClient } from '@supabase/supabase-js';

import { sha256Hex } from '../upload/file-facts';
import { resumableEndpoint, uploadDeps } from '../upload/upload-deps';
import { runUploadJob, type JobState, type UploadItem } from '../upload/upload-job';
import { uploadMime, uploadProblem } from '../upload/upload-rules';
import { MediaError } from './media-error';
import { mediaPublicUrl } from './media-url';
import type { MediaAsset } from './media-types';

/** A library file as a form needs it. */
export type LibraryFile = {
  id: string;
  name: string;
  url: string;
  mime: string | null;
  width: number | null;
  height: number | null;
};

const COLUMNS = 'id, name, storage_path, mime_type, width, height';

export const libraryFile = (client: SupabaseClient, a: Pick<MediaAsset, 'id' | 'name' | 'storage_path' | 'mime_type' | 'width' | 'height'>): LibraryFile => ({
  id: a.id,
  name: a.name,
  url: mediaPublicUrl(client, a.storage_path),
  mime: a.mime_type,
  width: a.width,
  height: a.height,
});

/**
 * One file into the library from a form, without the queue: the same checks, key, thumbnail and confirm as the
 * Upload button. A file whose bytes are already in the library is not sent again; the existing one is returned.
 * A taken name gets " (n)". Throws MediaError.
 */
export async function uploadToLibrary(
  client: SupabaseClient,
  file: File,
  dirs: string[],
  onProgress?: (fraction: number) => void,
): Promise<LibraryFile> {
  const mime = uploadMime(file);
  const problem = uploadProblem(mime, file.size);
  if (problem) throw new MediaError(problem, null, problem);

  const checksum = await sha256Hex(file);
  const { data: same } = await client
    .from('media_assets')
    .select(COLUMNS)
    .eq('checksum_sha256', checksum)
    .eq('status', 'ready')
    .is('deleted_at', null)
    .limit(1);
  if (same?.[0]) return libraryFile(client, same[0] as MediaAsset);

  const deps = uploadDeps(client, resumableEndpoint());
  const job: JobState = { file, mime, cancelled: false, checksum };
  let item: UploadItem = {
    id: 'form',
    name: file.name,
    size: file.size,
    parentId: null,
    dirs,
    status: 'queued',
    progress: 0,
    error: null,
    duplicateOf: null,
    conflict: 'keep_both',
    allowDuplicate: true,
  };
  await runUploadJob(item, job, deps, (patch) => {
    item = { ...item, ...patch };
    if (patch.progress !== undefined) onProgress?.(patch.progress);
  });
  if (item.status !== 'done' || !job.ticket) throw new MediaError(item.error ?? 'unknown', null, 'upload');

  const { data, error } = await client.from('media_assets').select(COLUMNS).eq('id', job.ticket.asset_id).single();
  if (error || !data) throw new MediaError('not_found', null, 'upload');
  return libraryFile(client, data as MediaAsset);
}

const slugs = new Map<string, Promise<string>>();

/** Library folder for a project's uploads: Projects/<slug> (the id until the slug is known). */
export function projectDirs(client: SupabaseClient, projectId: string): Promise<string[]> {
  let slug = slugs.get(projectId);
  if (!slug) {
    slug = Promise.resolve(client.from('project').select('slug').eq('id', projectId).maybeSingle()).then(
      ({ data }) => (data as { slug: string } | null)?.slug || projectId,
      () => projectId,
    );
    slugs.set(projectId, slug);
  }
  return slug.then((s) => ['Projects', s]);
}

/** Uploads for a project's media go to Projects/<slug>. */
export function projectUploader(client: SupabaseClient) {
  return async (file: File, projectId: string) => uploadToLibrary(client, file, await projectDirs(client, projectId));
}

export type ProjectUploader = ReturnType<typeof projectUploader>;
