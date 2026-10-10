import { activeYear } from '../engine/stages/timeline/timeline-vars';

/**
 * Which list rows are current at progress `t`: those starting in the stage's active year,
 * or, when the active year has no experience row (education only), in the latest year before it
 * (the first row's year when none is earlier). Same sign rule as the stage, so list and tip agree.
 */
export function timelineCurrentRows(rowYears: number[], signYears: number[], t: number): boolean[] {
  const active = activeYear(signYears, t);
  if (active === null || rowYears.length === 0) return rowYears.map(() => false);
  const earlier = rowYears.filter((y) => y <= active);
  const year = earlier.length > 0 ? Math.max(...earlier) : Math.min(...rowYears);
  return rowYears.map((y) => y === year);
}
