export const SOUND_PREF_KEY = 'portfolio.sound';

export const MUFFLE_OPEN_HZ = 22050;
export const MUFFLE_HALF_HZ = 750;
export const MUFFLE_FULL_HZ = 350;
export const MUFFLE_Q = 0.7;
export const MUFFLE_RAMP_IN_S = 0.25;
export const MUFFLE_RAMP_OUT_S = 0.35;

export const MUTE_RAMP_IN_S = 0.05;
export const UNMUTE_RAMP_S = 0.4;

/** Geometric cutoff between open / half / full (amount 0, 0.5, 1). */
export const muffleCutoffHz = (amount: number): number => {
  const open = MUFFLE_OPEN_HZ;
  const half = MUFFLE_HALF_HZ;
  const full = MUFFLE_FULL_HZ;
  if (amount <= 0.5) return open * (half / open) ** (amount / 0.5);
  return half * (full / half) ** ((amount - 0.5) / 0.5);
};