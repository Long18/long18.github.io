import { z } from 'zod';

export const stageContentRowSchema = z.object({
  stage_id: z.string().min(1),
  slot: z.string().min(1),
  ref_table: z.string().min(1),
  ref_id: z.string().min(1),
  sort: z.number().int(),
});

export type StageContentRow = z.infer<typeof stageContentRowSchema>;