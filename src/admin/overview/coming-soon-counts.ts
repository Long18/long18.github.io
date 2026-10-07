import type {
  CategoryRow,
  EducationRow,
  ExperienceRow,
  ProfileRow,
  ProjectRow,
  SiteTextRow,
  SkillRow,
} from '../../content/schema';

import type { ComingSoonItem } from './coming-soon';

export type ComingSoonCountsSource = {
  profile: ProfileRow[];
  experience: ExperienceRow[];
  education: EducationRow[];
  skills: SkillRow[];
  siteText: SiteTextRow[];
  categories: CategoryRow[];
  projects: ProjectRow[];
};

export function comingSoonFieldCount(items: ComingSoonItem[]): number {
  return items.reduce((sum, item) => sum + item.fields.length, 0);
}

export function comingSoonRecordCount(items: ComingSoonItem[]): number {
  return items.length;
}