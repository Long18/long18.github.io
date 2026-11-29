/**
 * Same values as the matching `--duration-*` tokens in src/styles/tokens.css, in milliseconds, for timers and
 * tweens that cannot read CSS; tests/motion/motion.test.ts keeps them equal. Callers zero them under reduced motion.
 */
export const DURATIONS = {
  fly: 720,
  floorIntro: 3200,
  chipScramble: 500,
} as const;
