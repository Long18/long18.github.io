/** Small characters that join the walker; `lag` stretches the walk-in so they trail it. */
export const MATES = [
  { name: 'new_blue', lag: 1.3 },
  { name: 'new_red', lag: 1.6 },
] as const;

/** Coins that pop out of the stat card: `at` is the `--bar` value that releases it, `dx` how far it lands from the card centre (rem). */
export const POP_COINS = [
  { at: 0.2, dx: -7 },
  { at: 0.4, dx: 7 },
  { at: 0.6, dx: -9 },
  { at: 0.8, dx: 9 },
  { at: 0.95, dx: -5 },
] as const;
