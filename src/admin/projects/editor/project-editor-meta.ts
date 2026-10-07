import { readLastBuildRequest } from '../../overview/last-build-store';
import { readUpdatedAt } from '../../overview/edited-since';
import type { ProjectRow } from '../../../content/schema';

import { overviewText } from '../../overview/overview-text';
import { projectsText } from '../projects-text';

const two = (n: number) => String(n).padStart(2, '0');

export function projectEditedSinceBuild(
  project: ProjectRow & { updated_at?: string | null },
): boolean {
  const lastBuild = readLastBuildRequest();
  if (!lastBuild) return false;
  const cutoff = Date.parse(lastBuild);
  const updated = readUpdatedAt(project);
  if (!updated) return false;
  const t = Date.parse(updated);
  return !Number.isNaN(cutoff) && !Number.isNaN(t) && t > cutoff;
}

export function formatProjectEditorMeta(input: {
  draft: ProjectRow;
  totalProjects: number;
  categoryLabel: string;
  featuredRank: number | null;
}): string {
  const parts: string[] = [
    `${two(input.draft.sort)} / ${two(input.totalProjects)}`,
    input.categoryLabel,
  ];
  if (input.draft.featured && input.featuredRank !== null) {
    parts.push(
      input.featuredRank === 1
        ? projectsText.editorMeta.featuredFirst
        : projectsText.editorMeta.featuredOrder(input.featuredRank),
    );
  }
  if (projectEditedSinceBuild(input.draft)) {
    parts.push(overviewText.editedSinceNote);
  }
  return parts.join(' · ');
}