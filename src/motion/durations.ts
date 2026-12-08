/**
 * Same values as the matching `--duration-*` tokens in src/styles/tokens.css, in milliseconds, for timers and
 * tweens that cannot read CSS; tests/motion/motion.test.ts keeps them equal. Callers zero the motion ones under reduced motion; `xpToast` is reading time and stays.
 */
export const DURATIONS = {
  fly: 720,
  floorIntro: 3200,
  chipScramble: 500,
  xpToast: 2400,
} as const;
