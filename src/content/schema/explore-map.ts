import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

const uvPointSchema = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);

export const exploreMapPropKindSchema = z.enum(['tree', 'house', 'rock', 'water']);

export const exploreMapZoneSchema = z.object({
  id: z.string().min(1),
  label: i18nTextSchema,
  color: z.string().min(1),
  polygon: z.array(uvPointSchema).min(3),
});

export const exploreMapPropSchema = z.object({
  kind: exploreMapPropKindSchema,
  u: z.number().min(0).max(1),
  v: z.number().min(0).max(1),
  scale: z.number().positive(),
});

export const exploreMapRowSchema = z.object({
  id: z.string().min(1),
  zones: z.array(exploreMapZoneSchema),
  roads: z.array(z.array(uvPointSchema).min(2)),
  props: z.array(exploreMapPropSchema),
  model_path: z.string().nullable(),
  published: z.boolean(),
  updated_at: z.string().optional(),
});

export const exploreMapPinRowSchema = z.object({
  project_id: z.string().min(1),
  u: z.number().min(0).max(1),
  v: z.number().min(0).max(1),
  zone_id: z.string().nullable(),
});

export type ExploreMapPropKind = z.infer<typeof exploreMapPropKindSchema>;
export type ExploreMapZone = z.infer<typeof exploreMapZoneSchema>;
export type ExploreMapProp = z.infer<typeof exploreMapPropSchema>;
export type ExploreMapRow = z.infer<typeof exploreMapRowSchema>;
export type ExploreMapPinRow = z.infer<typeof exploreMapPinRowSchema>;