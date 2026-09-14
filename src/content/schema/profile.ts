import { z } from 'zod';

import { i18nTextSchema } from './i18n-text';

const profileLinkRowSchema = z.object({
  label: z.string(),
  url: z.string().nullable(),
});

export const profileRowSchema = z.object({
  id: z.string().min(1),
  display_name: z.string().min(1),
  full_name: z.string().min(1),
  role: i18nTextSchema,
  location: i18nTextSchema,
  statement: i18nTextSchema,
  email: z.string().email(),
  links: z.array(profileLinkRowSchema),
  avatar_path: z.string().nullable(),
  resume_path: z.string().nullable(),
  resume_url: z.string().nullable(),
});

export type ProfileRow = z.infer<typeof profileRowSchema>;