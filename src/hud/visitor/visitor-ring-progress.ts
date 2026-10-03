/** Draft level floors (Port progression §4); visitor client may replace via event thresholds. */
export const DEFAULT_LEVEL_FLOOR_XP: readonly number[] = [
  0, 0, 100, 250, 450, 700, 1000,
];

export function levelXpFloor(level: number): number {
  const index = Math.min(Math.max(level, 1), DEFAULT_LEVEL_FLOOR_XP.length - 1);
  return DEFAULT_LEVEL_FLOOR_XP[index] ?? 0;
}

/** `nextThreshold` is XP required for the next level; 0 means max level. */
export function ringProgressPercent(
  xp: number,
  floorXp: number,
  nextThreshold: number,
): number {
  if (nextThreshold <= 0) {
    return 100;
  }
  const span = nextThreshold - floorXp;
  if (span <= 0) {
    return 100;
  }
  const raw = ((xp - floorXp) / span) * 100;
  return Math.min(100, Math.max(0, Math.round(raw)));
}

export function visitorRingProgress(
  xp: number,
  level: number,
  nextThreshold: number,
): number {
  return ringProgressPercent(xp, levelXpFloor(level), nextThreshold);
}