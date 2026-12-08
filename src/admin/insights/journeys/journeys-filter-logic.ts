import type { JourneySessionRow } from './journeys-logic';

export type JourneyFilters = {
  who: 'all' | 'signedIn' | 'anonymous';
  source: string;
  device: string;
  /** A page the session viewed (from a Traffic "Top pages" row). */
  page: string;
  country: string;
};

export const NO_FILTERS: JourneyFilters = { who: 'all', source: '', device: '', page: '', country: '' };

const PATH_STEPS = 3;

/** Pages in visit order, a page repeated back to back counted once, cut to the first three. */
export function pathSummary(events: { page_path: string; occurred_at: string }[]): { pages: string[]; more: number } {
  const sorted = [...events].sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at));
  const steps: string[] = [];
  for (const event of sorted) {
    if (steps[steps.length - 1] !== event.page_path) steps.push(event.page_path);
  }
  return { pages: steps.slice(0, PATH_STEPS), more: Math.max(0, steps.length - PATH_STEPS) };
}

export function filterSessions(rows: JourneySessionRow[], f: JourneyFilters): JourneySessionRow[] {
  return rows.filter(
    (row) =>
      (f.who === 'all' || (f.who === 'signedIn') === Boolean(row.user_id)) &&
      (!f.source || row.source === f.source) &&
      (!f.device || row.device_type === f.device) &&
      (!f.page || row.visited.includes(f.page)) &&
      (!f.country || row.country === f.country),
  );
}

/** The values a filter can take, each once, most used first. */
export function optionValues(rows: JourneySessionRow[], pick: (row: JourneySessionRow) => string | null): string[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = pick(row);
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([value]) => value);
}
