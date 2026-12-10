/** Rows of the Media Library tables (supabase/migrations/20261209100000_media_library.sql). Admin only. */

export type MediaFolder = {
  id: string;
  parent_id: string | null;
  name: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  purge_after: string | null;
  trash_root: string | null;
  starred_at: string | null;
};

export type MediaAsset = {
  id: string;
  folder_id: string | null;
  name: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  checksum_sha256: string | null;
  thumbnail_path: string | null;
  current_version: number;
  status: 'pending' | 'ready';
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  purge_after: string | null;
  trash_root: string | null;
  starred_at: string | null;
};

export type MediaUsage = {
  asset_id: string;
  entity_type: 'project' | 'profile' | 'skill' | 'explore_map' | 'static';
  entity_id: string;
  field: string;
  block_id: string | null;
  row_id: string;
  position: number;
};

/** What to do when a name is already used in the target folder. */
export type ConflictMode = 'replace' | 'keep_both' | 'skip';

export type MediaSelection = { folderIds: string[]; assetIds: string[] };

export type MoveResult = {
  moved: { type: 'folder' | 'asset'; id: string; from: string | null; name: string }[];
  skipped: number;
};

export type UploadTicket =
  | { skipped: true }
  | { asset_id: string; version: number; storage_path: string; name?: string; replace?: boolean };

export type CopyPair = {
  asset_id: string;
  from: string;
  to: string;
  thumb_from: string | null;
  thumb_to: string | null;
};
