import type { ProjectMediaRow } from '../../content/schema';
import type { LibraryFile } from '../media-library/data/library-upload';
import { kindFromMime } from './media-kind';

/** A media row pointing at a library file; null when the file is not an image or video. */
export function rowFromLibraryFile(row: ProjectMediaRow, file: LibraryFile): ProjectMediaRow | null {
  const kind = kindFromMime(file.mime ?? '', { animated: file.mime === 'image/gif' });
  if (!kind || kind === 'embed') return null;
  return {
    ...row,
    kind,
    path: file.url,
    url: null,
    width: file.width,
    height: file.height,
    playback: kind === 'video' ? (row.playback ?? 'loop') : null,
    // An animation is its own poster; a video keeps a poster chosen before; an image has none.
    poster_path: kind === 'animation' ? file.url : kind === 'video' ? row.poster_path : null,
  };
}
