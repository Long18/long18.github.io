import type { ProjectBlockRow, ProjectMediaRow } from '../../content/schema';
import { projectsText } from '../projects/projects-text';

/** One-line summary for a block header: body start, saved media count, row count, or empty. */
export function blockSummary(block: ProjectBlockRow, media: ProjectMediaRow[]): string {
  const body = block.body?.en?.trim();
  if (body) return body.slice(0, 64);
  const mediaCount = media.filter((row) => row.slot === 'block' && row.block_id === block.id).length;
  if (mediaCount > 0) return projectsText.sections.blockMediaCount(mediaCount);
  if (block.items.length > 0) return projectsText.sections.blockRowCount(block.items.length);
  return projectsText.sections.blockEmpty;
}
