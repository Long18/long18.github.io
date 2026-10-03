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

export type MediaStorageCleanup = {
  paths: string[];
};

export function collectObsoletePaths(
  previous: { path: string | null; poster_path: string | null },
  next: { path: string | null; poster_path: string | null },
): MediaStorageCleanup {
  const paths: string[] = [];
  if (previous.path && previous.path !== next.path) paths.push(previous.path);
  if (previous.poster_path && previous.poster_path !== next.poster_path) {
    paths.push(previous.poster_path);
  }
  return { paths };
}