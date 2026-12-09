import type { LibraryFile } from '../media-library/data/library-upload';
import { defaultBlockMediaRow } from '../media/block-media-row';
import { rowFromLibraryFile } from '../media/media-library-row';
import { mediaRowIsEmpty } from '../media/media-pending-file';
import type { GalleryItem } from './gallery-initial-items';

/** Library files into a gallery: empty draft slots first, then new items at the end; non-media files are skipped. */
export function galleryWithFiles(
  items: GalleryItem[],
  files: LibraryFile[],
  projectId: string,
  blockId: string,
): GalleryItem[] {
  const queue = files.filter((f) => rowFromLibraryFile(defaultBlockMediaRow(projectId, blockId, 0), f));
  const filled = items.map((item) => {
    if (!queue.length || !mediaRowIsEmpty(item.row) || item.pending.file) return item;
    const row = rowFromLibraryFile(item.row, queue.shift()!);
    return row ? { ...item, row, pending: {} } : item;
  });
  let sort = filled.reduce((max, item) => Math.max(max, item.row.sort), 0);
  const added: GalleryItem[] = [];
  for (const file of queue) {
    const row = rowFromLibraryFile(defaultBlockMediaRow(projectId, blockId, sort + 1), file);
    if (!row) continue;
    sort += 1;
    added.push({ key: `library-${file.id}-${sort}`, row, pending: {}, saved: null });
  }
  return [...filled, ...added];
}
