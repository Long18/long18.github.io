import type { SupabaseClient } from '@supabase/supabase-js';

import { uploadBegin, uploadFinalize } from '../data/media-rpc';
import { fileFacts, sha256Hex } from './file-facts';
import { folderResolver } from './folder-paths';
import { startTransfer } from './tus-upload';
import type { JobDeps } from './upload-job';

const BUCKET = 'media';

/** Supabase's resumable (tus) endpoint for this project. */
export const resumableEndpoint = () => `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/upload/resumable`;

/** The real browser and Supabase side of an upload job; one per drop, so the drop shares its folder lookups. */
export function uploadDeps(client: SupabaseClient, endpoint: string): JobDeps {
  return {
    checksum: sha256Hex,
    findDuplicate: async (checksum) => {
      const { data } = await client
        .from('media_assets')
        .select('name')
        .eq('checksum_sha256', checksum)
        .eq('status', 'ready')
        .is('deleted_at', null)
        .limit(1);
      return (data as { name: string }[] | null)?.[0]?.name ?? null;
    },
    resolveFolder: folderResolver(client),
    begin: (file, conflict) => uploadBegin(client, file, conflict),
    transfer: (file, path, mime, onProgress) => startTransfer(client, endpoint, { file, path, mime }, onProgress),
    facts: fileFacts,
    putThumbnail: async (path, thumbnail) => {
      // A replacement keeps the key thumb.webp, so it overwrites (needs the owner update and select policies).
      const { error } = await client.storage
        .from(BUCKET)
        .upload(path, thumbnail, { contentType: 'image/webp', upsert: true, cacheControl: '3600' });
      if (error) throw error;
    },
    finalize: (facts) => uploadFinalize(client, facts),
  };
}

/** Takes back what a cancelled job left: its new object and, for a new file, the pending row and thumbnail. */
export async function discardUpload(
  client: SupabaseClient,
  ticket: { asset_id: string; storage_path: string; replace?: boolean },
  cancelRow: (client: SupabaseClient, assetId: string) => Promise<void>,
): Promise<void> {
  const paths = ticket.replace
    ? [ticket.storage_path]
    : [ticket.storage_path, `portfolio/assets/${ticket.asset_id}/thumb.webp`];
  await client.storage.from(BUCKET).remove(paths);
  if (!ticket.replace) await cancelRow(client, ticket.asset_id);
}
