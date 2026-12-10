import { backfillProjectMediaCaption } from '../../content/backfill-project-media-caption';
import type { ProjectMediaRow } from '../../content/schema';

export function blockMediaRows(
  media: ProjectMediaRow[],
  projectId: string,
  blockId: string,
): ProjectMediaRow[] {
  return media
    .filter(
      (row) =>
        row.project_id === projectId && row.slot === 'block' && row.block_id === blockId,
    )
    .sort((a, b) => a.sort - b.sort)
    .map(backfillProjectMediaCaption);
}

export function defaultBlockMediaRow(
  projectId: string,
  blockId: string,
  sort: number,
): ProjectMediaRow {
  return {
    id: `draft-${blockId}-${sort}`,
    project_id: projectId,
    slot: 'block',
    block_id: blockId,
    kind: 'image',
    path: null,
    url: null,
    poster_path: null,
    playback: null,
    alt: { en: '' },
    caption: null,
    width: null,
    height: null,
    speed: 'auto',
    sort,
  };
}