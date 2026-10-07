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
  return { ok: true, value: parsed.data };
}

export function emptyProjectMetrics(): ProjectRow['metrics'] {
  return { downloads: { mode: 'live', sources: [] } };
}