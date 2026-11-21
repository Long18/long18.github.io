import { z } from 'zod';

export const localizedTitleSchema = z.object({
  en: z.string().min(1),
  vi: z.string().min(1),
});

export const plainRouteIdSchema = z.enum([
  'home',
  'about',
  'projects',
  'project',
  'contact',
  'versions',
]);

export const stageContentSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['gate', 'stage']),
  tone: z.enum(['dark', 'light']),
  lengthVh: z.number().positive(),
  end: z.enum(['hold', 'auto', 'none']),
  holdDurationMs: z.number().positive().optional(),
  title: localizedTitleSchema,
  plainRoute: plainRouteIdSchema.optional(),
});

export type StageContent = z.infer<typeof stageContentSchema>;

const HOLD_MS = 1500;

const rawStages: StageContent[] = [
  {
    id: 'press-start',
    kind: 'gate',
    tone: 'dark',
    lengthVh: 100,
    end: 'hold',
    holdDurationMs: HOLD_MS,
    title: { en: 'Press start', vi: 'Press start' },
    plainRoute: 'home',
  },
  {
    id: 'player',
    kind: 'stage',
    tone: 'light',
    lengthVh: 175,
    end: 'hold',
    holdDurationMs: HOLD_MS,
    title: { en: 'Player', vi: 'Player' },
    plainRoute: 'about',
  },
  {
    id: 'shipped',
    kind: 'stage',
    tone: 'light',
    lengthVh: 250,
    end: 'auto',
    title: { en: 'Shipped', vi: 'Shipped' },
    plainRoute: 'projects',
  },
  {
    id: 'stack',
    kind: 'stage',
    tone: 'light',
    lengthVh: 325,
    end: 'hold',
    holdDurationMs: HOLD_MS,
    title: { en: 'Stack', vi: 'Stack' },
    plainRoute: 'about',
  },
  {
    id: 'timeline',
    kind: 'stage',
    tone: 'light',
    lengthVh: 368,
    end: 'auto',
    title: { en: 'Timeline', vi: 'Timeline' },
    plainRoute: 'about',
  },
  {
    id: 'explore',
    kind: 'stage',
    tone: 'light',
    lengthVh: 100,
    end: 'none',
    title: { en: 'Explore', vi: 'Explore' },
    plainRoute: 'projects',
  },
];

export const STAGES = z.array(stageContentSchema).parse(rawStages);

export const defaultHoldDurationMs = HOLD_MS;