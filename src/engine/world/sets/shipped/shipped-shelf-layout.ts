/** World layout for the shipped shelf set (origin at shelf centre). */
export const SHELF = {
  y: 1.35,
  z: 0,
  boardH: 0.95,
  boardW: 0.72,
  pitch: 1.05,
  crowdZ: 2.6,
  carryZ: 1.1,
  entryX: -5.8,
} as const;

/** Ground X for board `i` of `count`, evenly on the plank. */
export function shelfBoardX(i: number, count: number): number {
  const n = Math.max(1, count);
  const span = (n - 1) * SHELF.pitch;
  return -span / 2 + i * SHELF.pitch;
}

/** Crowd row along X: carriers and three leaners share one line in front of the shelf. */
export function shippedCrowdX(i: number, count: number): number {
  const mid = Math.floor(count / 2);
  const slot = i < mid ? i : i + 3;
  const total = count + 3;
  const span = (total - 1) * 0.85;
  return -span / 2 + slot * 0.85;
}