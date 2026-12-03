/** Share of the way from the last work anniversary to the next (0 to 1): the XP bar under the level on About. */
export function levelProgress(starts: string[], today: Date): number {
  const times = starts.map((value) => Date.parse(value)).filter(Number.isFinite);
  if (times.length === 0) return 0;
  const first = new Date(Math.min(...times));
  const anniversary = (year: number) => Date.UTC(year, first.getUTCMonth(), first.getUTCDate());
  let year = today.getUTCFullYear();
  if (anniversary(year) > today.getTime()) year -= 1;
  const from = anniversary(year);
  return (today.getTime() - from) / (anniversary(year + 1) - from);
}
