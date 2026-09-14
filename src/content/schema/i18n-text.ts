import { z } from 'zod';

export const i18nTextSchema = z.object({
  en: z.string().min(1),
  vi: z.string().optional(),
});

export const i18nTextArraySchema = z.array(i18nTextSchema);

/** D46: optional copy may be empty until the owner fills it in the admin. */
export const i18nOptionalTextSchema = z.object({
  en: z.string(),
  vi: z.string().optional(),
});

export type I18nText = z.infer<typeof i18nTextSchema>;
export type I18nOptionalText = z.infer<typeof i18nOptionalTextSchema>;