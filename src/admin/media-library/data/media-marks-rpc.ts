import type { SupabaseClient } from '@supabase/supabase-js';

import { toMediaError } from './media-error';
import type { MediaSelection } from './media-types';

async function call(client: SupabaseClient, fn: string, args: Record<string, unknown>): Promise<number> {
  const { data, error } = await client.rpc(fn, args);
  if (error) throw toMediaError(error);
  return data as number;
}

export const starItems = (client: SupabaseClient, items: MediaSelection, on: boolean) =>
  call(client, 'media_star', { p_folder_ids: items.folderIds, p_asset_ids: items.assetIds, p_on: on });

/** Put a tag on files, or take it off; the tag is made or deleted with its first or last file. */
export const tagAssets = (client: SupabaseClient, assetIds: string[], name: string, on: boolean) =>
  call(client, 'media_tag', { p_asset_ids: assetIds, p_name: name, p_on: on });
