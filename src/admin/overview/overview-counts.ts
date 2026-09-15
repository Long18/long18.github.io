import type { CategoryRow, ExperienceRow, ProjectRow, SiteTextRow, SkillRow } from '../../content/schema';

export type OverviewCounts = {
  projectsPublished: number;
  projectsTotal: number;
  categories: number;
  experience: number;
  skills: number;
  siteTextKeys: number;
};

export function computeOverviewCounts(input: {
  projects: ProjectRow[];
  categories: CategoryRow[];
  experience: ExperienceRow[];
  skills: SkillRow[];
  siteText: SiteTextRow[];
}): OverviewCounts {
  const projectsPublished = input.projects.filter((p) => p.published).length;
  return {
    projectsPublished,
    projectsTotal: input.projects.length,
    categories: input.categories.length,
    experience: input.experience.length,
    skills: input.skills.length,
    siteTextKeys: input.siteText.length,
  };
}