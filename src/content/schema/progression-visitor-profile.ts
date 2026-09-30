import { z } from 'zod';

export const visitorProfileRowSchema = z.object({
  user_id: z.string().uuid(),
  display_name: z.string().min(1),
  avatar_url: z.string().url().nullable(),
  xp_total: z.number().int().nonnegative(),
  level: z.number().int().positive(),
  created_at: z.string().datetime(),
  last_seen_at: z.string().datetime(),
});

export type VisitorProfileRow = z.infer<typeof visitorProfileRowSchema>;