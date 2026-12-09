import type { SupabaseClient } from '@supabase/supabase-js';
import { Box, File, Film, Folder } from 'runeicons-react';

import { mediaPublicUrl } from '../data/media-url';
import type { MediaRow } from './media-index';
import { isImage } from './media-format';

/** Small picture for a row: the stored thumbnail, else the image itself (lazy), else an icon for the kind. */
export function MediaThumb({ client, row, size = 20 }: { client: SupabaseClient; row: MediaRow; size?: number }) {
  if (row.kind === 'folder') return <Folder size={size} aria-hidden />;
  const { mime_type: mime, thumbnail_path: thumb, storage_path: key } = row.item;
  if (thumb || isImage(mime)) {
    return <img className="mlib-thumb__img" src={mediaPublicUrl(client, thumb ?? key)} alt="" loading="lazy" decoding="async" />;
  }
  if (mime?.startsWith('video/')) return <Film size={size} aria-hidden />;
  if (mime === 'model/gltf-binary') return <Box size={size} aria-hidden />;
  return <File size={size} aria-hidden />;
}
