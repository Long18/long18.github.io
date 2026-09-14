import { z } from 'zod';

import {
  categoryRowSchema,
  educationRowSchema,
  experienceRowSchema,
  profileRowSchema,
  projectRowSchema,
  siteTextRowSchema,
  skillRowSchema,
  stageContentRowSchema,
  type CategoryRow,
  type EducationRow,
  type ExperienceRow,
  type ProfileRow,
  type ProjectRow,
  type SiteTextRow,
  type SkillRow,
  type StageContentRow,
} from '../schema';

import { resolveI18n, type SnapshotLocale } from './resolve-i18n';

export type RawContentRows = {
  profile: unknown[];
  experience: unknown[];
  education: unknown[];
  skill: unknown[];
  category: unknown[];
  project: unknown[];
  stage_content: unknown[];
  site_text: unknown[];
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
};

function parseRow<T>(
  table: string,
  schema: z.ZodType<T>,
  raw: unknown,
  idField: 'id' | 'key',
): T {
  const id =
    raw !== null && typeof raw === 'object' && idField in raw
      ? String((raw as Record<string, unknown>)[idField])
      : 'unknown';
  try {
    return schema.parse(raw);
  } catch {
    throw new Error(`Parse failed for ${table} row "${id}"`);
  }
}

function parseTable<T>(
  table: string,
  schema: z.ZodType<T>,
  rows: unknown[],
  idField: 'id' | 'key' = 'id',
): T[] {
  return rows.map((raw) => parseRow(table, schema, raw, idField));
}

function resolveProfile(row: ProfileRow, locale: SnapshotLocale): ResolvedProfile {
  return {
    ...row,
    role: resolveI18n(row.role, locale),
    location: resolveI18n(row.location, locale),
    statement: resolveI18n(row.statement, locale),
  };
}

function resolveExperience(
  row: ExperienceRow,
  locale: SnapshotLocale,
): ResolvedExperience {
  return {
    ...row,
    role: resolveI18n(row.role, locale),
    summary: resolveI18n(row.summary, locale),
    highlights: row.highlights.map((h) => resolveI18n(h, locale)),
  };
}

function resolveEducation(row: EducationRow, locale: SnapshotLocale): ResolvedEducation {
  return {
    ...row,
    degree: resolveI18n(row.degree, locale),
    note: resolveI18n(row.note, locale),
  };
}

function resolveCategory(row: CategoryRow, locale: SnapshotLocale): ResolvedCategory {
  return { ...row, label: resolveI18n(row.label, locale) };
}

function resolveProject(row: ProjectRow, locale: SnapshotLocale): ResolvedProject {
  return {
    ...row,
    headline: resolveI18n(row.headline, locale),
    team_note: resolveI18n(row.team_note, locale),
    role: resolveI18n(row.role, locale),
    summary: resolveI18n(row.summary, locale),
    outcome: resolveI18n(row.outcome, locale),
    highlights: row.highlights.map((h) => ({
      title: resolveI18n(h.title, locale),
      text: resolveI18n(h.text, locale),
    })),
  };
}

export function buildSnapshot(
  rows: RawContentRows,
  locale: SnapshotLocale,
): ContentSnapshot {
  const profiles = parseTable('profile', profileRowSchema, rows.profile);
  if (profiles.length === 0) {
    throw new Error('Parse failed for profile row "unknown"');
  }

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
    projects: parseTable('project', projectRowSchema, rows.project)
      .filter((r) => r.published)
      .sort((a, b) => a.sort - b.sort)
      .map((r) => resolveProject(r, locale)),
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
  };
}