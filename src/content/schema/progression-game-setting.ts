import { z } from 'zod';

export const gameSettingRowSchema = z.object({
  id: z.string().min(1),
  daily_xp_cap: z.number().int().positive(),
});

export type GameSettingRow = z.infer<typeof gameSettingRowSchema>;