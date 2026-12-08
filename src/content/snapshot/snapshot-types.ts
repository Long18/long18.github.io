import type {
  CategoryRow,
  EducationRow,
  ExperienceRow,
  ExploreMapPinRow,
  ExploreMapProp,
  ExploreMapRow,
  ProfileRow,
  ProjectRow,
  SkillRow,
  StageContentRow,
  XpLevelRow,
  XpRuleRow,
} from '../schema';

import type { ResolvedProjectMedia, ResolvedProjectSection } from './group-project-page';
import type { SnapshotLocale } from './resolve-i18n';

export type RawContentRows = {
  profile: unknown[];
  experience: unknown[];
  education: unknown[];
  skill: unknown[];
  category: unknown[];
  project: unknown[];
  project_section: unknown[];
  project_block: unknown[];
  project_media: unknown[];
  stage_content: unknown[];
  site_text: unknown[];
  explore_map: unknown[];
  explore_map_pins: unknown[];
  xp_rule: unknown[];
  xp_level: unknown[];
  game_setting: unknown[];
};

export type ResolvedExploreMapZone = Omit<ExploreMapRow['zones'][number], 'label'> & {
  label: string;
};

export type ResolvedExploreMap = {
  id: string;
  zones: ResolvedExploreMapZone[];
  roads: ExploreMapRow['roads'];
  props: ExploreMapProp[];
  model_path: string | null;
};

export type ResolvedProfile = Omit<ProfileRow, 'role' | 'location' | 'statement'> & {
  role: string;
  location: string;
  statement: string;
};

export type ResolvedExperience = Omit<
  ExperienceRow,
  'role' | 'summary' | 'highlights'
> & {
  role: string;
  summary: string;
  highlights: string[];
};

export type ResolvedEducation = Omit<EducationRow, 'degree' | 'note'> & {
  degree: string;
  note: string;
};

export type ResolvedCategory = Omit<CategoryRow, 'label'> & { label: string };

export type ResolvedProject = Omit<
  ProjectRow,
  'headline' | 'team_note' | 'role' | 'summary' | 'outcome' | 'highlights'
> & {
  headline: string;
  team_note: string;
  role: string;
  summary: string;
  outcome: string;
  highlights: { title: string; text: string }[];
  sections: ResolvedProjectSection[];
  cover: ResolvedProjectMedia | null;
  hero: ResolvedProjectMedia | null;
};

export type ResolvedXpRule = Omit<XpRuleRow, 'label' | 'enabled'> & { label: string };

export type ResolvedXpLevel = Omit<XpLevelRow, 'title'> & { title: string };

export type ResolvedProgression = {
  rules: ResolvedXpRule[];
  levels: ResolvedXpLevel[];
  dailyXpCap: number;
};

export type ContentSnapshot = {
  locale: SnapshotLocale;
  profile: ResolvedProfile;
  experience: ResolvedExperience[];
  education: ResolvedEducation[];
  skills: SkillRow[];
  categories: ResolvedCategory[];
  projects: ResolvedProject[];
  stageContent: StageContentRow[];
  siteText: Record<string, string>;
  exploreMap: ResolvedExploreMap | null;
  explorePins: ExploreMapPinRow[];
  /** Null with no `game_setting` row (the admin preview) or in a snapshot written before progression was added. */
  progression: ResolvedProgression | null;
};