import type { SupabaseClient } from '@supabase/supabase-js';

import { toMediaError } from './media-error';
import type {
  ConflictMode,
  CopyPair,
  MediaSelection,
  MediaUsage,
  MoveResult,
  UploadTicket,
} from './media-types';

async function call<T>(client: SupabaseClient, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client.rpc(fn, args);
  if (error) throw toMediaError(error);
  return data as T;
}

export const createFolder = (client: SupabaseClient, parentId: string | null, name: string) =>
  call<{ id: string; name: string }>(client, 'media_folder_create', { p_parent: parentId, p_name: name });

export const renameItem = (client: SupabaseClient, type: 'folder' | 'asset', id: string, name: string) =>
  call<void>(client, 'media_rename', { p_type: type, p_id: id, p_name: name });

export const moveItems = (
  client: SupabaseClient,
  items: MediaSelection,
  targetId: string | null,
  conflict: ConflictMode | null,
) =>
  call<MoveResult>(client, 'media_move', {
    p_folder_ids: items.folderIds,
    p_asset_ids: items.assetIds,
    p_target: targetId,
    p_conflict: conflict,
  });

export const trashItems = (client: SupabaseClient, items: MediaSelection) =>
  call<number>(client, 'media_trash', { p_folder_ids: items.folderIds, p_asset_ids: items.assetIds });

export const restoreItems = (client: SupabaseClient, rootIds: string[]) =>
  call<number>(client, 'media_restore', { p_ids: rootIds });

/** null empties the whole trash. The objects go at the next purge run (`runPurge`). */
export const deleteForever = (client: SupabaseClient, rootIds: string[] | null) =>
  call<number>(client, 'media_delete_forever', { p_ids: rootIds });

export const usageFor = (client: SupabaseClient, items: MediaSelection) =>
  call<MediaUsage[]>(client, 'media_usage_for', { p_folder_ids: items.folderIds, p_asset_ids: items.assetIds });

export const uploadBegin = (
  client: SupabaseClient,
  file: { folderId: string | null; name: string; mime: string; size: number },
  conflict: ConflictMode | null,
) =>
  call<UploadTicket>(client, 'media_upload_begin', {
    p_folder: file.folderId,
    p_name: file.name,
    p_mime: file.mime,
    p_size: file.size,
    p_conflict: conflict,
  });

export type UploadFacts = {
  assetId: string;
  version: number;
  storagePath: string;
  mime: string;
  size: number;
  checksum: string | null;
  width: number | null;
  height: number | null;
  thumbnailPath: string | null;
};

export const uploadFinalize = (client: SupabaseClient, facts: UploadFacts) =>
  call<void>(client, 'media_upload_finalize', {
    p_asset_id: facts.assetId,
    p_version: facts.version,
    p_storage_path: facts.storagePath,
    p_mime: facts.mime,
    p_size: facts.size,
    p_checksum: facts.checksum,
    p_width: facts.width,
    p_height: facts.height,
    p_thumbnail_path: facts.thumbnailPath,
  });

export const copyBegin = (
  client: SupabaseClient,
  items: MediaSelection,
  targetId: string | null,
  conflict: ConflictMode | null,
) =>
  call<{ copies: CopyPair[]; skipped: number }>(client, 'media_copy_begin', {
    p_folder_ids: items.folderIds,
    p_asset_ids: items.assetIds,
    p_target: targetId,
    p_conflict: conflict,
  });

export const copyFinalize = (client: SupabaseClient, assetIds: string[]) =>
  call<number>(client, 'media_copy_finalize', { p_asset_ids: assetIds });

export const logAction = (
  client: SupabaseClient,
  action: 'download' | 'download_zip',
  targetType: 'asset' | 'folder' | 'selection',
  targetId: string | null,
  metadata: Record<string, unknown>,
) =>
  call<void>(client, 'media_log', {
    p_action: action,
    p_target_type: targetType,
    p_target_id: targetId,
    p_metadata: metadata,
  });

export const updateSettings = (client: SupabaseClient, trashRetentionDays: number, maxVersions: number) =>
  call<void>(client, 'media_settings_update', {
    p_trash_retention_days: trashRetentionDays,
    p_max_versions: maxVersions,
  });

/** Run the purge now (Empty trash, Delete forever) instead of waiting for the daily job. */
export async function runPurge(client: SupabaseClient): Promise<void> {
  const { error } = await client.functions.invoke('media/purge', { method: 'POST' });
  if (error) throw toMediaError({ message: 'unknown', details: error.message });
}

/** Drops a pending upload's row so its name is free again; a ready file is left alone. */
export const uploadCancel = (client: SupabaseClient, assetId: string) =>
  call<void>(client, 'media_upload_cancel', { p_asset_id: assetId });

export type BrokenRef = {
  entity_type: MediaUsage['entity_type'];
  entity_id: string;
  field: string;
  block_id: string | null;
  row_id: string;
  storage_key: string;
  reason: 'missing' | 'trashed';
};

export const brokenRefs = (client: SupabaseClient) => call<BrokenRef[]>(client, 'media_broken_refs', {});

export const bucketSize = (client: SupabaseClient) =>
  call<{ objects: number; bytes: number }[]>(client, 'media_bucket_size', {}).then((rows) => rows[0] ?? { objects: 0, bytes: 0 });

/** Rewrites references to `dropIds` (and their old versions) to `keepId`, trashes them; returns references changed. */
export const mergeAssets = (client: SupabaseClient, keepId: string, dropIds: string[]) =>
  call<number>(client, 'media_merge', { p_keep: keepId, p_drop: dropIds });
