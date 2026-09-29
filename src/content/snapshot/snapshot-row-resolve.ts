import { z } from 'zod';

import {
  type CategoryRow,
  type EducationRow,
  type ExperienceRow,
  type ProfileRow,
  type ProjectRow,
} from '../schema';

import type { ResolvedProjectMedia, ResolvedProjectSection } from './group-project-page';
import { resolveI18n, type SnapshotLocale } from './resolve-i18n';
import type {
  ResolvedCategory,
  ResolvedEducation,
  ResolvedExperience,
  ResolvedProfile,
  ResolvedProject,
} from './snapshot-types';

export function parseRow<T>(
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

export function parseTable<T>(
  table: string,
  schema: z.ZodType<T>,
  rows: unknown[],
  idField: 'id' | 'key' = 'id',
): T[] {
  return rows.map((raw) => parseRow(table, schema, raw, idField));
}

export function resolveProfile(
  row: ProfileRow,
  locale: SnapshotLocale,
): ResolvedProfile {
  return {
    ...row,
    role: resolveI18n(row.role, locale),
    location: resolveI18n(row.location, locale),
    statement: resolveI18n(row.statement, locale),
  };
}

export function resolveExperience(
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

export function resolveEducation(
  row: EducationRow,
  locale: SnapshotLocale,
): ResolvedEducation {
  return {
    ...row,
    degree: resolveI18n(row.degree, locale),
    note: resolveI18n(row.note, locale),
  };
}

export function resolveCategory(
  row: CategoryRow,
  locale: SnapshotLocale,
): ResolvedCategory {
  return { ...row, label: resolveI18n(row.label, locale) };
}

export function resolveProject(
  row: ProjectRow,
  locale: SnapshotLocale,
  page: {
    sections: ResolvedProjectSection[];
    cover: ResolvedProjectMedia | null;
    hero: ResolvedProjectMedia | null;
  },
): ResolvedProject {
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
    sections: page.sections,
    cover: page.cover,
    hero: page.hero,
  };
}