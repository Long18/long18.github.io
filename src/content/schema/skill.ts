import { z } from 'zod';

export const skillGroupSchema = z.enum([
  'language',
  'engine',
  'tool',
  'principle',
  'soft',
]);

export const skillRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  group: skillGroupSchema,
  icon: z.string().nullable(),
  icon_path: z.string().nullable(),
  mark: z.string().max(3).nullable(),
  featured: z.boolean(),
  sort: z.number().int(),
});

export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type SkillRow = z.infer<typeof skillRowSchema>;