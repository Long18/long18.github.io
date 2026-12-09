import type { ProjectMediaRow } from '../../content/schema';

import { isAllowedEmbedUrl } from './embed-hosts';
import { isPastedImageUrl } from './media-kind';

async function imageSize(url: string): Promise<{ width: number | null; height: number | null }> {
  const img = new Image();
  img.src = url;
  const ok = await img.decode().then(() => true, () => false);
  return ok ? { width: img.naturalWidth, height: img.naturalHeight } : { width: null, height: null };
}

/** The row a pasted link turns into: an image link keeps it as the path, anything else is an embed. */
export async function rowFromPastedUrl(row: ProjectMediaRow, raw: string): Promise<ProjectMediaRow> {
  const url = raw.trim();
  if (isPastedImageUrl(url)) {
    return { ...row, kind: 'image', path: url, url: null, poster_path: null, playback: null, ...(await imageSize(url)) };
  }
  if (!isAllowedEmbedUrl(url)) return { ...row, kind: 'embed', path: null, url };
  return { ...row, kind: 'embed', path: null, url, poster_path: null, playback: null, width: null, height: null };
}
