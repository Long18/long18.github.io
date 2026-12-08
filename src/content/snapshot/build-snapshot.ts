import {
  categoryRowSchema,
  educationRowSchema,
  experienceRowSchema,
  exploreMapPinRowSchema,
  exploreMapRowSchema,
  profileRowSchema,
  projectRowSchema,
  siteTextRowSchema,
  skillRowSchema,
  stageContentRowSchema,
  type ExploreMapPinRow,
  type SiteTextRow,
} from '../schema';

import { groupProjectPage } from './group-project-page';
import { resolveI18n } from './resolve-i18n';
import { resolveProgression } from './resolve-progression';
import {
  parseTable,
  resolveCategory,
  resolveEducation,
  resolveExperience,
  resolveProfile,
  resolveProject,
} from './snapshot-row-resolve';
import type {
  ContentSnapshot,
  RawContentRows,
  ResolvedExploreMap,
} from './snapshot-types';

export type {
  ContentSnapshot,
  RawContentRows,
  ResolvedCategory,
  ResolvedEducation,
  ResolvedExperience,
  ResolvedExploreMap,
  ResolvedProfile,
  ResolvedProject,
  ResolvedProgression,
  ResolvedXpLevel,
  ResolvedXpRule,
} from './snapshot-types';
export type { ResolvedProjectMedia, ResolvedProjectSection } from './group-project-page';

export function buildSnapshot(
  rows: RawContentRows,
  locale: ContentSnapshot['locale'],
): ContentSnapshot {
  const profiles = parseTable('profile', profileRowSchema, rows.profile);
  if (profiles.length === 0) {
    throw new Error('Parse failed for profile row "unknown"');
  }

  const projectRows = parseTable('project', projectRowSchema, rows.project);
  const publishedProjectIds = new Set(
    projectRows.filter((r) => r.published).map((r) => r.id),
  );

  const mapRows = parseTable('explore_map', exploreMapRowSchema, rows.explore_map);
  const publishedMap = mapRows.find((r) => r.id === 'main' && r.published);
  let exploreMap: ResolvedExploreMap | null = null;
  if (publishedMap) {
    exploreMap = {
      id: publishedMap.id,
      zones: publishedMap.zones.map((zone) => ({
        ...zone,
        label: resolveI18n(zone.label, locale),
      })),
      roads: publishedMap.roads,
      props: publishedMap.props,
      model_path: publishedMap.model_path,
    };
  }

  const explorePins: ExploreMapPinRow[] = exploreMap
    ? parseTable(
        'explore_map_pins',
        exploreMapPinRowSchema,
        rows.explore_map_pins,
      ).filter((pin) => publishedProjectIds.has(pin.project_id))
    : [];
  const pageByProject = groupProjectPage(
    projectRows,
    {
      project_section: rows.project_section,
      project_block: rows.project_block,
      project_media: rows.project_media,
    },
    locale,
  );

  return {
    locale,
    profile: resolveProfile(profiles[0]!, locale),
    experience: parseTable('experience', experienceRowSchema, rows.experience)
      .sort((a, b) => a.sort - b.sort)
      .map((r) => resolveExperience(r, locale)),
    education: parseTable('education', educationRowSchema, rows.education).map(
      (r) => resolveEducation(r, locale),
    ),
    skills: parseTable('skill', skillRowSchema, rows.skill).sort(
      (a, b) => a.sort - b.sort,
    ),
    categories: parseTable('category', categoryRowSchema, rows.category)
      .filter((r) => r.published)
      .sort((a, b) => a.sort - b.sort)
      .map((r) => resolveCategory(r, locale)),
    projects: projectRows
      .filter((r) => r.published)
      .sort((a, b) => a.sort - b.sort)
      .map((r) => {
        const page = pageByProject.get(r.id) ?? {
          sections: [],
          cover: null,
          hero: null,
        };
        return resolveProject(r, locale, page);
      }),
    stageContent: parseTable(
      'stage_content',
      stageContentRowSchema,
      rows.stage_content,
    ).sort((a, b) => a.sort - b.sort),
    siteText: Object.fromEntries(
      parseTable('site_text', siteTextRowSchema, rows.site_text, 'key').map(
        (r: SiteTextRow) => [r.key, resolveI18n(r.value, locale)] as const,
      ),
    ),
    exploreMap,
    explorePins,
    progression: resolveProgression(rows, locale),
  };
}