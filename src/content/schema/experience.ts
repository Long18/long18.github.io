import { z } from 'zod';

import { i18nOptionalTextSchema, i18nTextSchema } from './i18n-text';

export const experienceRowSchema = z.object({
  id: z.string().min(1),
  company: z.string().min(1),
  role: i18nTextSchema,
  started_on: z.string().min(1),
  ended_on: z.string().nullable(),
  summary: i18nOptionalTextSchema,
  highlights: z.array(i18nTextSchema),
  tech: z.array(z.string()),
  sort: z.number().int(),
});

export type ExperienceRow = z.infer<typeof experienceRowSchema>;