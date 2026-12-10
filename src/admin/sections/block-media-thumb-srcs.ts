import type { ProjectMediaRow } from '../../content/schema';

const THUMB_LIMIT = 3;

/** Saved file URLs for a block, sort order, capped for the closed summary. */
export function blockMediaThumbSrcs(media: ProjectMediaRow[], blockId: string, limit = THUMB_LIMIT): string[] {
  return media
    .filter((row) => row.slot === 'block' && row.block_id === blockId)
    .sort((a, b) => a.sort - b.sort)
    .map((row) => row.poster_path ?? row.path)
    .filter((src): src is string => Boolean(src))
    .slice(0, limit);
}
