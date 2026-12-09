import type { SupabaseClient } from '@supabase/supabase-js';

import { toMediaError } from './media-error';

/** A share link as the owner sees it (no password hash). */
export type MediaShare = {
  id: string;
  token: string;
  asset_id: string | null;
  folder_id: string | null;
  has_password: boolean;
  allow_download: boolean;
  expires_at: string | null;
  view_count: number;
  last_viewed_at: string | null;
  created_at: string;
  revoked_at: string | null;
};

export type MediaVersion = {
  version: number;
  storage_path: string;
  size_bytes: number | null;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  created_at: string;
};

export type ShareTarget = { type: 'asset' | 'folder'; id: string; name: string };

const SHARE_COLUMNS =
  'id, token, asset_id, folder_id, has_password, allow_download, expires_at, view_count, last_viewed_at, created_at, revoked_at';

async function rows<T>(query: PromiseLike<{ data: unknown; error: { message?: string } | null }>): Promise<T[]> {
  const { data, error } = await query;
  if (error) throw toMediaError(error);
  return (data ?? []) as T[];
}

async function call<T>(client: SupabaseClient, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client.rpc(fn, args);
  if (error) throw toMediaError(error);
  return data as T;
}

/** Links not revoked, newest first; with a target, only that file's or folder's. */
export const listShares = (client: SupabaseClient, target?: ShareTarget) => {
  let query = client.from('media_shares').select(SHARE_COLUMNS).is('revoked_at', null);
  if (target) query = query.eq(target.type === 'asset' ? 'asset_id' : 'folder_id', target.id);
  return rows<MediaShare>(query.order('created_at', { ascending: false }));
};

export const createShare = (
  client: SupabaseClient,
  target: ShareTarget,
  options: { password: string | null; expiresAt: string | null; allowDownload: boolean },
) =>
  call<{ id: string; token: string }>(client, 'media_share_create', {
    p_type: target.type,
    p_id: target.id,
    p_password: options.password,
    p_expires_at: options.expiresAt,
    p_allow_download: options.allowDownload,
  });

export const revokeShare = (client: SupabaseClient, id: string) => call<void>(client, 'media_share_revoke', { p_id: id });

/** The public page for a link, on the site this admin runs on. */
export const shareUrl = (token: string) => `${window.location.origin}/s/${token}`;

export const listVersions = (client: SupabaseClient, assetId: string) =>
  rows<MediaVersion>(
    client
      .from('media_asset_versions')
      .select('version, storage_path, size_bytes, mime_type, width, height, created_at')
      .eq('asset_id', assetId)
      .order('version', { ascending: false }),
  );

/** Makes `version` current again; returns how many references were rewritten. */
export const restoreVersion = (client: SupabaseClient, assetId: string, version: number) =>
  call<number>(client, 'media_version_restore', { p_asset_id: assetId, p_version: version });
