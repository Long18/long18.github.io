import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

export const projectSectionRowSchema = z.object({
  id: z.string().min(1),
  project_id: z.string().min(1),
  slug: z.string().min(1),
  title: i18nTextSchema,
  sort: z.number().int(),
});

export type ProjectSectionRow = z.infer<typeof projectSectionRowSchema>;