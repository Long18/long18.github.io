import { z } from 'zod';

import { i18nOptionalTextSchema, i18nTextSchema } from './i18n-text';

export const educationRowSchema = z.object({
  id: z.string().min(1),
  school: z.string().min(1),
  degree: i18nTextSchema,
  started_on: z.string().min(1),
  ended_on: z.string().nullable(),
  note: i18nOptionalTextSchema,
});

export type EducationRow = z.infer<typeof educationRowSchema>;