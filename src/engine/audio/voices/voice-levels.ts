export const BED_GAIN = 0.14;
export const SHOT_GAIN = 0.4;

export const BED_LEVELS = {
  gate: 0.5,
  s1: 0.55,
  s23: 0.55,
  s45: 1,
  s5: 0.7,
} as const;

export type BedId = keyof typeof BED_LEVELS;

export const bedPeakGain = (id: BedId, share = 1): number => BED_LEVELS[id] * BED_GAIN * share;

export const shotPeakGain = (level: number): number => level * SHOT_GAIN;

export const DRAWING_LOOP_LEVEL_MAX = 0.255;
export const DRAWING_SPEED_FULL = 2000;
export const HOLD_SWEEP_LEVEL = 0.75;
export const HOLD_CLIP_SECONDS = 2;
export const HOLD_RATE_SCALE = 0.75;