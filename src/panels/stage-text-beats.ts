/** Triggered text windows per stage (Port §4); only shipped and stack filled in this pass. */

export type StageTextBeat = {
  readonly field: string;
  readonly start: number;
  readonly end: number;
};

export const SHIPPED_TEXT_BEATS: readonly StageTextBeat[] = [
  { field: 'headline', start: 0, end: 1 },
  { field: 'subtitle', start: 0, end: 1 },
  { field: 'card-1', start: 0, end: 0.38 },
  { field: 'card-2', start: 0.38, end: 0.62 },
  { field: 'card-3', start: 0.62, end: 1 },
];

export const STACK_TEXT_BEATS: readonly StageTextBeat[] = [
  { field: 'headline', start: 0, end: 1 },
  { field: 'subtitle', start: 0, end: 1 },
  { field: 'card', start: 0.2, end: 1 },
  { field: 'chip-0', start: 0.25, end: 1 },
  { field: 'chip-1', start: 0.33, end: 1 },
  { field: 'chip-2', start: 0.41, end: 1 },
  { field: 'chip-3', start: 0.49, end: 1 },
  { field: 'chip-4', start: 0.57, end: 1 },
  { field: 'chip-5', start: 0.65, end: 1 },
  { field: 'chip-6', start: 0.7, end: 1 },
];