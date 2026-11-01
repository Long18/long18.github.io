import type { Slot } from './beat-slots';

/** A short phrase from the stage copy (`stage.<id>.<field>`), the window of local progress it is shown in, and its corner. */
export type StageTextBeat = {
  readonly field: string;
  readonly start: number;
  readonly end: number;
  readonly slot: Slot;
};

/** Beats per content id. Same-slot beats never overlap in time; explore has none (map only). */
export const STAGE_BEATS: Readonly<Record<string, readonly StageTextBeat[]>> = {
  player: [
    { field: 'profile-beat-1', start: 0, end: 0.3, slot: 'tl' },
    { field: 'profile-beat-2', start: 0.28, end: 0.55, slot: 'br' },
    { field: 'profile-beat-3', start: 0.52, end: 0.78, slot: 'tl' },
    { field: 'profile-beat-4', start: 0.74, end: 1, slot: 'br' },
  ],
  shipped: [
    { field: 'beat-1', start: 0, end: 0.36, slot: 'tl' },
    { field: 'beat-2', start: 0.12, end: 0.36, slot: 'bl' },
    { field: 'beat-3', start: 0.38, end: 0.6, slot: 'tr' },
    { field: 'beat-4', start: 0.5, end: 0.6, slot: 'br' },
    { field: 'beat-5', start: 0.64, end: 1, slot: 'tl' },
    { field: 'beat-6', start: 0.74, end: 1, slot: 'bl' },
  ],
  stack: [
    { field: 'beat-1', start: 0, end: 0.3, slot: 'tl' },
    { field: 'beat-2', start: 0.22, end: 0.52, slot: 'br' },
    { field: 'beat-3', start: 0.5, end: 0.78, slot: 'tl' },
    { field: 'beat-4', start: 0.74, end: 1, slot: 'br' },
  ],
  timeline: [
    { field: 'beat-1', start: 0, end: 0.3, slot: 'bl' },
    { field: 'beat-2', start: 0.26, end: 0.55, slot: 'br' },
    { field: 'beat-3', start: 0.52, end: 0.8, slot: 'bl' },
    { field: 'beat-4', start: 0.76, end: 1, slot: 'br' },
  ],
  explore: [],
};
