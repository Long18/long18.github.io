import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

export const categoryRowSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  label: i18nTextSchema,
  sort: z.number().int(),
  published: z.boolean(),
});

export type CategoryRow = z.infer<typeof categoryRowSchema>;