import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

export const xpCountedSchema = z.enum([
  'once',
  'per_stage',
  'per_project',
  'per_item',
]);

export const xpRuleRowSchema = z.object({
  key: z.string().min(1),
  label: i18nTextSchema,
  event_names: z.array(z.string().min(1)).min(1),
  xp: z.number().int().positive(),
  counted: xpCountedSchema,
  cap_xp: z.number().int().positive().nullable(),
  enabled: z.boolean(),
  sort: z.number().int(),
});

export type XpCounted = z.infer<typeof xpCountedSchema>;
export type XpRuleRow = z.infer<typeof xpRuleRowSchema>;