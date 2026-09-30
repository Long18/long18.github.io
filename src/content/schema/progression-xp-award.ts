import { z } from 'zod';

export const xpAwardRowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  rule_key: z.string().min(1),
  subject_key: z.string().min(1),
  xp: z.number().int().positive(),
  event_id: z.string().uuid().nullable(),
  awarded_at: z.string().datetime(),
});

export type XpAwardRow = z.infer<typeof xpAwardRowSchema>;