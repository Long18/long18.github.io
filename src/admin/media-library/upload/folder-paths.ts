import type { SupabaseClient } from '@supabase/supabase-js';

import { MediaError } from '../data/media-error';
import { createFolder } from '../data/media-rpc';

async function childFolder(client: SupabaseClient, parentId: string | null, name: string): Promise<string> {
  const find = async () => {
    const query = client.from('media_folders').select('id, name').is('deleted_at', null);
    const { data, error } = await (parentId ? query.eq('parent_id', parentId) : query.is('parent_id', null));
    if (error) throw error;
    return (data as { id: string; name: string }[]).find((f) => f.name.toLowerCase() === name.toLowerCase())?.id;
  };
  const found = await find();
  if (found) return found;
  try {
    return (await createFolder(client, parentId, name)).id;
  } catch (error) {
    // Another upload of the same drop made it first.
    const again = error instanceof MediaError && error.code === 'name_taken' ? await find() : undefined;
    if (again) return again;
    throw error;
  }
}

/** Finds or makes each dropped sub-folder once per drop, however many files sit in it. */
export function folderResolver(client: SupabaseClient) {
  const cache = new Map<string, Promise<string | null>>();
  const resolve = (parentId: string | null, dirs: string[]): Promise<string | null> => {
    if (!dirs.length) return Promise.resolve(parentId);
    const key = `${parentId ?? ''}/${dirs.join('/')}`;
    let pending = cache.get(key);
    if (!pending) {
      pending = resolve(parentId, dirs.slice(0, -1)).then((parent) => childFolder(client, parent, dirs.at(-1)!));
      pending.catch(() => cache.delete(key));
      cache.set(key, pending);
    }
    return pending;
  };
  return resolve;
}
