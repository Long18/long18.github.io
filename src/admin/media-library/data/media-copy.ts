import type { SupabaseClient } from '@supabase/supabase-js';

import { copyBegin, copyFinalize } from './media-rpc';
import type { ConflictMode, MediaSelection } from './media-types';

const BUCKET = 'media';

/** Copy files and folders: reserve rows, copy each object (and its thumbnail) in Storage, confirm the ones that landed. */
export async function copyItems(
  client: SupabaseClient,
  items: MediaSelection,
  targetId: string | null,
  conflict: ConflictMode | null,
  onProgress?: (done: number, total: number) => void,
): Promise<{ copied: number; failed: number; skipped: number }> {
  const { copies, skipped } = await copyBegin(client, items, targetId, conflict);
  const landed: string[] = [];
  for (const [index, pair] of copies.entries()) {
    const { error } = await client.storage.from(BUCKET).copy(pair.from, pair.to);
    if (!error) {
      if (pair.thumb_from && pair.thumb_to) await client.storage.from(BUCKET).copy(pair.thumb_from, pair.thumb_to);
      landed.push(pair.asset_id);
    }
    onProgress?.(index + 1, copies.length);
  }
  // Rows whose object did not land stay pending and are purged after a day.
  const copied = landed.length ? await copyFinalize(client, landed) : 0;
  return { copied, failed: copies.length - landed.length, skipped };
}
