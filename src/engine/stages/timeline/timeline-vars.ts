import type { StageVars } from '../stage-view';

const indexAt = (n: number, t: number) => Math.min(n - 1, Math.floor(t * n));

/** The year the road has reached, or null when there are no years. */
export function activeYear(years: number[], t: number): number | null {
  return years.length === 0 ? null : years[indexAt(years.length, t)]!;
}

/** `--road` draws the path; `--active` is the signpost index; `--year` feeds the meter. */
export function timelineVars(t: number, years: number[]): StageVars {
  return { '--road': t, '--active': Math.max(0, indexAt(years.length, t)), '--year': activeYear(years, t) ?? 0 };
}
