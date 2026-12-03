/** Share of the stage's scroll during which the white sheet stays opaque and hides the card floor behind the clouds. */
const HOLD = 0.35;
const CLEAR = 0.85;

/**
 * Opacity of the white sheet over the card floor, driven by the stage's scroll `t` rather than the clock: the clouds
 * cover the floor for most of the stage, and it shows only as the stage ends. Reduced motion has no sheet at all.
 */
export function sheetOpacity(t: number, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  const x = Math.min(1, Math.max(0, (t - HOLD) / (CLEAR - HOLD)));
  return 1 - x * x * (3 - 2 * x);
}
