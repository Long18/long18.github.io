import type { CategoryRow, ProjectRow } from '../../content/schema';

import { buildComingSoonItems } from './coming-soon';
import type { ComingSoonCountsSource } from './coming-soon-counts';
import { comingSoonFieldCount, comingSoonRecordCount } from './coming-soon-counts';
import { countMissingVietnamese } from './missing-vietnamese';

export type OverviewCounts = {
  projectsTotal: number;
  projectsPublished: number;
  featuredOnStage2: number;
  categories: number;
  comingSoonFields: number;
  comingSoonRecords: number;
  missingVietnamese: number;
};

export function computeOverviewCounts(
  input: ComingSoonCountsSource & {
    projects: ProjectRow[];
    categories: CategoryRow[];
  },
): OverviewCounts {
  const projectsPublished = input.projects.filter((p) => p.published).length;
  const comingSoon = buildComingSoonItems(input.projects, input.profile);
  return {
    projectsTotal: input.projects.length,
    projectsPublished,
    featuredOnStage2: input.projects.filter((p) => p.featured).length,
    categories: input.categories.length,
    comingSoonFields: comingSoonFieldCount(comingSoon),
    comingSoonRecords: comingSoonRecordCount(comingSoon),
    missingVietnamese: countMissingVietnamese(input),
  };
}

export function projectsTrend(
  published: number,
  total: number,
): { text: string; tone: 'up' | 'down' } {
  const drafts = total - published;
  if (drafts <= 0) return { text: 'all live', tone: 'up' };
  return { text: `${drafts} drafts`, tone: 'down' };
}