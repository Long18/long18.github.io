import type { StageVars } from '../stage-view';

/** Where sign `i` stands along the road (0..1); shared by the CSS `left` and the spawn mark. */
export const signMark = (i: number, n: number) => (i + 0.5) / n;

/** Signs the runner has reached, minus one (the current one), never below 0. */
const indexAt = (n: number, t: number) => Math.max(0, Array.from({ length: n }, (_, i) => signMark(i, n)).filter((m) => m <= t).length - 1);

/** The year the road has reached, or null when there are no years. */
export function activeYear(years: number[], t: number): number | null {
  return years.length === 0 ? null : years[indexAt(years.length, t)]!;
}

/** `--road` draws the path; `--active` is the signpost index; `--year` feeds the meter; `--spawn-N` is 1 once the runner reaches sign N. */
export function timelineVars(t: number, years: number[]): StageVars {
  const vars: StageVars = { '--road': t, '--active': indexAt(years.length, t), '--year': activeYear(years, t) ?? 0 };
  years.forEach((_, i) => { vars[`--spawn-${i}`] = t >= signMark(i, years.length) ? 1 : 0; });
  return vars;
}
