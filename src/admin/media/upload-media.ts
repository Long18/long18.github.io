import type { SupabaseClient } from '@supabase/supabase-js';

const BUCKET = 'media';

export async function uploadToMediaBucket(
  client: SupabaseClient,
  path: string,
  body: Blob | File,
): Promise<string | null> {
  const { error } = await client.storage.from(BUCKET).upload(path, body, { upsert: true });
  return error?.message ?? null;
}

export async function deleteStorageObjects(
  client: SupabaseClient,
  paths: string[],
): Promise<string | null> {
  const list = paths.map((p) => p.trim()).filter(Boolean);
  if (list.length === 0) return null;
  const { error } = await client.storage.from(BUCKET).remove(list);
  return error?.message ?? null;
}
