import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';

export type TimelineData = {
  /** Distinct start years, ascending. */
  years: number[];
  /** One milestone line per year, same order as `years`. */
  tips: string[][];
};

/** Experience and education rows grouped by the year they started. */
export function timelineData(snapshot: ContentSnapshot): TimelineData {
  const rows = [
    ...snapshot.experience.map((r) => ({ on: r.started_on, line: `${r.company} · ${r.role}` })),
    ...snapshot.education.map((r) => ({ on: r.started_on, line: `${r.school} · ${r.degree}` })),
  ].map((r) => ({ year: Number(r.on.slice(0, 4)), line: r.line }));
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  return { years, tips: years.map((y) => rows.filter((r) => r.year === y).map((r) => r.line)) };
}
