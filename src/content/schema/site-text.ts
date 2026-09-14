import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

export const siteTextRowSchema = z.object({
  key: z.string().min(1),
  value: i18nTextSchema,
});

export type SiteTextRow = z.infer<typeof siteTextRowSchema>;