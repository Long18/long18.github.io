import type {
  ContentSnapshot,
  ResolvedProject,
} from '../../content/snapshot/build-snapshot';

export const EXPLORE_GRID_COLUMNS = 3;

export type ExploreCategoryChip = {
  id: string;
  label: string;
  count: number;
};

export function publishedExploreProjects(
  snapshot: ContentSnapshot,
): ResolvedProject[] {
  return snapshot.projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort - b.sort);
}

export function categoryLabelForProject(
  snapshot: ContentSnapshot,
  categoryId: string,
): string {
  return (
    snapshot.categories.find((c) => c.id === categoryId)?.label ?? categoryId
  );
}

export function exploreCategoryChips(
  snapshot: ContentSnapshot,
  projects: ResolvedProject[],
): ExploreCategoryChip[] {
  const byCategory = new Map<string, number>();
  for (const project of projects) {
    byCategory.set(
      project.category_id,
      (byCategory.get(project.category_id) ?? 0) + 1,
    );
  }
  const chips: ExploreCategoryChip[] = [];
  const categories = snapshot.categories
    .filter((c) => c.published)
    .sort((a, b) => a.sort - b.sort);
  for (const category of categories) {
    const count = byCategory.get(category.id) ?? 0;
    if (count === 0) {
      continue;
    }
    chips.push({ id: category.id, label: category.label, count });
  }
  return chips;
}

export function filterExploreByCategory(
  projects: ResolvedProject[],
  categoryId: string | 'all',
): ResolvedProject[] {
  if (categoryId === 'all') {
    return projects;
  }
  return projects.filter((p) => p.category_id === categoryId);
}

export type GridArrow = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

export function moveGridFocusIndex(
  index: number,
  total: number,
  columns: number,
  key: GridArrow,
): number {
  if (total <= 0) {
    return 0;
  }
  const row = Math.floor(index / columns);
  const col = index % columns;
  const maxRow = Math.ceil(total / columns) - 1;
  let nextRow = row;
  let nextCol = col;
  switch (key) {
    case 'ArrowLeft':
      nextCol = Math.max(0, col - 1);
      break;
    case 'ArrowRight':
      nextCol = Math.min(columns - 1, col + 1);
      break;
    case 'ArrowUp':
      nextRow = Math.max(0, row - 1);
      break;
    case 'ArrowDown':
      nextRow = Math.min(maxRow, row + 1);
      break;
    default:
      break;
  }
  const next = nextRow * columns + nextCol;
  return Math.min(total - 1, Math.max(0, next));
}

export function wrapDeckIndex(
  index: number,
  delta: -1 | 1,
  total: number,
): number {
  if (total <= 0) {
    return 0;
  }
  const next = index + delta;
  if (next < 0) {
    return total - 1;
  }
  if (next >= total) {
    return 0;
  }
  return next;
}

export function shouldCloseExploreCard(key: string): boolean {
  return key === 'Escape';
}