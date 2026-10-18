export type CrowdMember = { color: 'yellow' | 'blue' | 'red'; size: 'sm' | 'md'; side: 'left' | 'right' };

/** Three small characters per side, listed from the main trio outward (a thin crowd keeps the stage inside a 500 px screen); side and size are fixed, so no randomness. */
export const CROWD: readonly CrowdMember[] = [
  { color: 'red', size: 'md', side: 'left' },
  { color: 'blue', size: 'sm', side: 'left' },
  { color: 'yellow', size: 'md', side: 'left' },
  { color: 'blue', size: 'md', side: 'right' },
  { color: 'yellow', size: 'sm', side: 'right' },
  { color: 'red', size: 'md', side: 'right' },
];

/** Crowd scale per size (1 = 64 CSS px tall). */
export const CROWD_SCALE = { sm: 0.62, md: 0.8 } as const;

/** Coins in one copy of the ticker strip; the strip is rendered twice for a seamless loop. */
export const TICKER_COINS = 16;
