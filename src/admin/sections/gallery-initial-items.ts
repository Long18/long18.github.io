import { backfillProjectMediaCaption } from '../../content/backfill-project-media-caption';
import type { ProjectMediaRow } from '../../content/schema';
import { defaultBlockMediaRow } from '../media/block-media-row';
import type { MediaFieldPending } from '../media/media-pending-file';
import type { GalleryItemState } from './block-form-gallery-item';

export type GalleryItem = GalleryItemState & { saved: ProjectMediaRow | null };

/** Saved rows first, padded with drafts to the two a gallery needs; a saved row is never dropped. */
export function galleryInitialItems(
  savedRows: ProjectMediaRow[],
  projectId: string,
  blockId: string,
): GalleryItem[] {
  const saved = savedRows.map((raw) => {
    const row = backfillProjectMediaCaption(raw);
    return {
      key: row.id,
      row,
      pending: {} as MediaFieldPending,
      saved: raw,
    };
  });
  let nextSort = savedRows.reduce((max, row) => Math.max(max, row.sort), 0);
  const drafts: GalleryItem[] = [];
  while (saved.length + drafts.length < 2) {
    nextSort += 1;
    drafts.push({
      key: `draft-${nextSort}`,
      row: defaultBlockMediaRow(projectId, blockId, nextSort),
      pending: {},
      saved: null,
    });
  }
  return [...saved, ...drafts];
}
