export type CrowdMember = { name: 'new_yellow' | 'new_blue' | 'new_red'; size: 'sm' | 'md'; side: 'left' | 'right' };

/** Small characters on the baseline, listed from the main trio outward; side and size are fixed, so no randomness. */
export const CROWD: readonly CrowdMember[] = [
  { name: 'new_red', size: 'md', side: 'left' },
  { name: 'new_blue', size: 'sm', side: 'left' },
  { name: 'new_yellow', size: 'md', side: 'left' },
  { name: 'new_red', size: 'sm', side: 'left' },
  { name: 'new_yellow', size: 'sm', side: 'left' },
  { name: 'new_blue', size: 'md', side: 'right' },
  { name: 'new_yellow', size: 'sm', side: 'right' },
  { name: 'new_red', size: 'md', side: 'right' },
  { name: 'new_blue', size: 'sm', side: 'right' },
  { name: 'new_blue', size: 'md', side: 'right' },
];

/** Coins in one copy of the ticker strip; the strip is rendered twice for a seamless loop. */
export const TICKER_COINS = 16;
