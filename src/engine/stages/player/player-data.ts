import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';

/** Whole years from the earliest experience start to `today`; 0 with no rows. */
export function playerData(snapshot: ContentSnapshot, today: Date): { years: number } {
  const starts = snapshot.experience.map((row) => Date.parse(row.started_on)).filter(Number.isFinite);
  if (starts.length === 0) return { years: 0 };
  const from = new Date(Math.min(...starts));
  let years = today.getUTCFullYear() - from.getUTCFullYear();
  const beforeAnniversary =
    today.getUTCMonth() < from.getUTCMonth() ||
    (today.getUTCMonth() === from.getUTCMonth() && today.getUTCDate() < from.getUTCDate());
  if (beforeAnniversary) years -= 1;
  return { years: Math.max(0, years) };
}
