import { z } from 'zod';

import { i18nOptionalTextSchema, i18nTextSchema } from './i18n-text';

export const projectMediaSlotSchema = z.enum(['cover', 'hero', 'block']);

export const projectMediaKindSchema = z.enum([
  'image',
  'animation',
  'video',
  'embed',
]);

export const projectMediaPlaybackSchema = z.enum(['loop', 'controls']);

export const projectMediaSpeedSchema = z.enum([
  'auto',
  'still',
  'slow',
  'medium',
  'fast',
  'counter',
]);

export const projectMediaRowSchema = z
  .object({
    id: z.string().min(1),
    project_id: z.string().min(1),
    slot: projectMediaSlotSchema,
    block_id: z.string().min(1).nullable(),
    kind: projectMediaKindSchema,
    path: z.string().min(1).nullable(),
    url: z.string().min(1).nullable(),
    poster_path: z.string().nullable(),
    playback: projectMediaPlaybackSchema.nullable(),
    alt: i18nTextSchema.nullable(),
    caption: i18nOptionalTextSchema.nullable(),
    width: z.number().int().positive().nullable(),
    height: z.number().int().positive().nullable(),
    speed: projectMediaSpeedSchema,
    sort: z.number().int(),
  })
  .superRefine((row, ctx) => {
    if (row.kind === 'embed') {
      if (!row.url) {
        ctx.addIssue({
          code: 'custom',
          message: 'embed rows require url',
          path: ['url'],
        });
      }
      if (row.path) {
        ctx.addIssue({
          code: 'custom',
          message: 'embed rows must not set path',
          path: ['path'],
        });
      }
    } else if (!row.path) {
      ctx.addIssue({
        code: 'custom',
        message: 'file media requires path',
        path: ['path'],
      });
    }
    if (row.slot === 'block' && !row.block_id) {
      ctx.addIssue({
        code: 'custom',
        message: 'block slot requires block_id',
        path: ['block_id'],
      });
    }
    if (row.slot !== 'block' && row.block_id) {
      ctx.addIssue({
        code: 'custom',
        message: 'cover and hero must not set block_id',
        path: ['block_id'],
      });
    }
  });

export type ProjectMediaRow = z.infer<typeof projectMediaRowSchema>;
export type ProjectMediaSlot = z.infer<typeof projectMediaSlotSchema>;