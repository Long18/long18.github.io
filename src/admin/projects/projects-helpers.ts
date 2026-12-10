import type { CategoryRow, ProjectRow } from '../../content/schema';
import { projectMetricsSchema } from '../../content/schema';

export type ProjectsTabId = 'projects' | 'categories';

export function parseProjectsTab(raw: string | null): ProjectsTabId {
  return raw === 'categories' ? 'categories' : 'projects';
}

/** Projects list year column: start year only (Port projects.html). */
export function projectListYear(row: ProjectRow): string {
  const raw = row.started_on?.trim() ?? '';
  if (!raw) return '—';
  const year = raw.slice(0, 4);
  return year || '—';
}

/** Stage 2 order among featured projects (by saved `sort`). */
export function featuredRankByProject(projects: ProjectRow[]): Map<string, number> {
  const featured = sortBySortField(projects.filter((p) => p.featured));
  const ranks = new Map<string, number>();
  featured.forEach((p, index) => ranks.set(p.id, index + 1));
  return ranks;
}

export function categoryLabel(
  categories: CategoryRow[],
  categoryId: string,
): string {
  const hit = categories.find((c) => c.id === categoryId);
  return hit?.label.en ?? categoryId;
}

export function filterByCategory(
  rows: ProjectRow[],
  categoryId: string | null,
): ProjectRow[] {
  if (!categoryId) return rows;
  return rows.filter((r) => r.category_id === categoryId);
}

export function sortBySortField<T extends { sort: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.sort - b.sort);
}

export function countMovedRows(before: string[], after: string[]): number {
  const indexOf = new Map(before.map((id, i) => [id, i]));
  let moved = 0;
  after.forEach((id, i) => {
    const prev = indexOf.get(id);
    if (prev !== undefined && prev !== i) moved += 1;
  });
  return moved;
}

export function moveRowId(order: string[], id: string, delta: -1 | 1): string[] {
  const index = order.indexOf(id);
  if (index < 0) return order;
  const next = index + delta;
  if (next < 0 || next >= order.length) return order;
  const copy = [...order];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item!);
  return copy;
}

export function projectCountByCategory(
  projects: ProjectRow[],
  categoryId: string,
  publishedOnly: boolean,
): number {
  return projects.filter(
    (p) =>
      p.category_id === categoryId && (!publishedOnly || p.published),
  ).length;
}

export type MetricsSourceFieldErrors = {
  source?: string;
  value?: string;
  as_of?: string;
};

/** Per-row field errors while editing (empty package / figure / snapshot month). */
export function metricsSourceFieldErrors(
  row: ProjectRow['metrics']['downloads']['sources'][number],
  mode: ProjectRow['metrics']['downloads']['mode'],
  copy: {
    packageRequired: string;
    figureRequired: string;
    asOfRequired: string;
  },
): MetricsSourceFieldErrors {
  const errors: MetricsSourceFieldErrors = {};
  if (!row.source.trim()) errors.source = copy.packageRequired;
  if (row.value === '' || row.value === 0) errors.value = copy.figureRequired;
  if (mode === 'as_of' && !(row.as_of?.trim())) errors.as_of = copy.asOfRequired;
  return errors;
}

export function metricsDraftHasBlockingErrors(
  metrics: ProjectRow['metrics'],
  copy: {
    packageRequired: string;
    figureRequired: string;
    asOfRequired: string;
  },
): boolean {
  return metrics.downloads.sources.some(
    (row) => Object.keys(metricsSourceFieldErrors(row, metrics.downloads.mode, copy)).length > 0,
  );
}

export function parseMetricsJson(
  raw: string,
):
  | { ok: true; value: ProjectRow['metrics'] }
  | { ok: false; message: string } {
  let data: unknown;
  try {
    data = JSON.parse(raw) as unknown;
  } catch {
    return { ok: false, message: 'Invalid JSON' };
  }
  const parsed = projectMetricsSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid' };
  }
  const mode = parsed.data.downloads.mode;
  if (mode === 'as_of') {
    const missingMonth = parsed.data.downloads.sources.some((row) => !row.as_of?.trim());
    if (missingMonth) {
      return { ok: false, message: 'Snapshot mode needs a month on every store.' };
    }
  }
  return { ok: true, value: parsed.data };
}

export function emptyProjectMetrics(): ProjectRow['metrics'] {
  return { downloads: { mode: 'live', sources: [] } };
}

/**
 * Form draft reader: keeps incomplete rows while typing.
 * Save still goes through `parseMetricsJson` (strict).
 */
export function readMetricsDraft(raw: string): ProjectRow['metrics'] {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== 'object') return emptyProjectMetrics();
    const downloads = (data as { downloads?: unknown }).downloads;
    if (!downloads || typeof downloads !== 'object') return emptyProjectMetrics();
    const modeRaw = (downloads as { mode?: unknown }).mode;
    const mode = modeRaw === 'as_of' ? 'as_of' : 'live';
    const list = (downloads as { sources?: unknown }).sources;
    if (!Array.isArray(list)) return { downloads: { mode, sources: [] } };
    const sources: ProjectRow['metrics']['downloads']['sources'] = [];
    for (const row of list) {
      if (!row || typeof row !== 'object') continue;
      const r = row as Record<string, unknown>;
      const store =
        r.store === 'app_store' ? 'app_store' : r.store === 'google_play' ? 'google_play' : null;
      if (!store) continue;
      sources.push({
        store,
        source: typeof r.source === 'string' ? r.source : '',
        value: typeof r.value === 'number' || typeof r.value === 'string' ? r.value : 0,
        as_of: typeof r.as_of === 'string' ? r.as_of : null,
        fetched_at: typeof r.fetched_at === 'string' ? r.fetched_at : null,
      });
    }
    return { downloads: { mode, sources } };
  } catch {
    return emptyProjectMetrics();
  }
}

/** Stage 2 line from the first store row only (order is intentional). */
export function formatDownloadsLine(metrics: ProjectRow['metrics']): string | null {
  const source = metrics.downloads.sources[0];
  if (!source?.source.trim()) return null;
  if (source.value === '' || source.value === 0) return null;
  return typeof source.value === 'number'
    ? `${source.value}+ downloads`
    : `${source.value} downloads`;
}

export function stringifyProjectMetrics(metrics: ProjectRow['metrics']): string {
  return JSON.stringify(metrics, null, 2);
}

/** Keep integers as numbers so the public line gets the "+" suffix. */
export function parseMetricValue(raw: string): string | number {
  const trimmed = raw.trim();
  if (trimmed === '') return 0;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}