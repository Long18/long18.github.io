import { z } from 'zod';

import { i18nOptionalTextSchema, i18nTextSchema } from './i18n-text';

export const projectStoreSchema = z.enum(['google_play', 'app_store']);

export const projectDownloadSourceSchema = z.object({
  store: projectStoreSchema,
  source: z.string().min(1),
  value: z.union([z.string(), z.number()]),
  as_of: z.string().nullable(),
  fetched_at: z.string().nullable(),
});

export const projectMetricsSchema = z.object({
  downloads: z.object({
    mode: z.enum(['live', 'as_of']),
    sources: z.array(projectDownloadSourceSchema),
  }),
});

export const projectLinksSchema = z.object({
  store: z.string().nullable(),
  /** Rows saved before the App Store link existed have no key. */
  appStore: z.string().nullable().default(null),
  site: z.string().nullable(),
  source: z.string().nullable(),
  video: z.string().nullable(),
  /** A web build the project page opens in its player, e.g. `/Games/ToiletTapTap/`. Older rows have no key. */
  play: z.string().nullable().default(null),
});

const projectHighlightSchema = z.object({
  title: i18nTextSchema,
  text: i18nOptionalTextSchema,
});

export const projectRowSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  headline: i18nTextSchema,
  category_id: z.string().min(1),
  engine: z.string().min(1),
  started_on: z.string().min(1),
  ended_on: z.string().nullable(),
  team_size: z.number().int().nullable(),
  team_note: i18nOptionalTextSchema,
  role: i18nOptionalTextSchema,
  summary: i18nOptionalTextSchema,
  outcome: i18nOptionalTextSchema,
  highlights: z.array(projectHighlightSchema).max(4),
  tech: z.array(z.string()),
  links: projectLinksSchema,
  metrics: projectMetricsSchema,
  featured: z.boolean(),
  published: z.boolean(),
  sort: z.number().int(),
});

export type ProjectDownloadSource = z.infer<typeof projectDownloadSourceSchema>;
export type ProjectLinks = z.infer<typeof projectLinksSchema>;
export type ProjectMetrics = z.infer<typeof projectMetricsSchema>;
export type ProjectRow = z.infer<typeof projectRowSchema>;