import { z } from 'zod';

import { i18nOptionalTextSchema, i18nTextSchema } from './i18n-text';

export const projectBlockKindSchema = z.enum([
  'text',
  'media',
  'gallery',
  'cards',
  'stats',
  'quote',
  'embed',
]);

export const projectBlockWidthSchema = z.enum(['full', 'narrow']);

export const projectBlockArrangementSchema = z.enum([
  'collage',
  'row',
  'columns',
  'carousel',
]);

export const projectBlockMotionSchema = z.enum(['drift', 'none']);

const projectBlockCardItemSchema = z.object({
  title: i18nTextSchema,
  text: i18nOptionalTextSchema,
});

const projectBlockStatItemSchema = z.object({
  figure: z.string().min(1),
  caption: i18nOptionalTextSchema,
});

export const projectBlockItemsSchema = z.array(
  z.union([projectBlockCardItemSchema, projectBlockStatItemSchema]),
);

export const projectBlockRowSchema = z.object({
  id: z.string().min(1),
  section_id: z.string().min(1),
  kind: projectBlockKindSchema,
  heading: i18nOptionalTextSchema.nullable(),
  body: i18nOptionalTextSchema.nullable(),
  items: projectBlockItemsSchema,
  width: projectBlockWidthSchema.nullable(),
  arrangement: projectBlockArrangementSchema.nullable(),
  motion: projectBlockMotionSchema.nullable(),
  sort: z.number().int(),
});

export type ProjectBlockKind = z.infer<typeof projectBlockKindSchema>;
export type ProjectBlockRow = z.infer<typeof projectBlockRowSchema>;