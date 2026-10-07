import type {
  CategoryRow,
  EducationRow,
  ExperienceRow,
  ProfileRow,
  ProjectRow,
  SiteTextRow,
} from '../../content/schema';
import type { I18nOptionalText, I18nText } from '../../content/schema/i18n-text';

function gapInRequired(text: I18nText): number {
  return text.vi?.trim() ? 0 : 1;
}

function gapInOptional(text: I18nOptionalText | undefined | null): number {
  if (!text?.en?.trim()) return 0;
  return text.vi?.trim() ? 0 : 1;
}

export function countMissingVietnamese(input: {
  profile: ProfileRow[];
  experience: ExperienceRow[];
  education: EducationRow[];
  projects: ProjectRow[];
  categories: CategoryRow[];
  siteText: SiteTextRow[];
}): number {
  let n = 0;
  for (const row of input.profile) {
    n += gapInRequired(row.role) + gapInRequired(row.location) + gapInRequired(row.statement);
  }
  for (const row of input.experience) {
    n += gapInRequired(row.role) + gapInOptional(row.summary);
    for (const h of row.highlights) n += gapInRequired(h);
  }
  for (const row of input.education) {
    n += gapInRequired(row.degree) + gapInOptional(row.note);
  }
  for (const row of input.projects) {
    n += gapInRequired(row.headline) + gapInOptional(row.team_note) + gapInOptional(row.role);
    n += gapInOptional(row.summary) + gapInOptional(row.outcome);
    for (const h of row.highlights) {
      n += gapInRequired(h.title) + gapInOptional(h.text);
    }
  }
  for (const row of input.categories) n += gapInRequired(row.label);
  for (const row of input.siteText) n += gapInRequired(row.value);
  return n;
}