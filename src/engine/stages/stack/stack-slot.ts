export const POOL_COLS = 6;

/** Deterministic place of coin `i`: pool column and row, the side its carrier comes from, and a lane (0-2) so neighbours do not overlap. */
export function coinSlot(i: number) {
  return { col: i % POOL_COLS, row: Math.floor(i / POOL_COLS), side: i % 2 === 0 ? -1 : 1, lane: i % 3 };
}
