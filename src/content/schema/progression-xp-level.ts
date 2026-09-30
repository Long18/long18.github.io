import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

export const xpLevelRowSchema = z.object({
  level: z.number().int().positive(),
  xp_required: z.number().int().nonnegative(),
  title: i18nTextSchema,
});

export type XpLevelRow = z.infer<typeof xpLevelRowSchema>;