import type {
  ContentSnapshot,
  ResolvedCategory,
  ResolvedProject,
} from '../../content/snapshot/build-snapshot';

export type WorksCategoryChip = {
  slug: string;
  label: string;
  count: number;
};

export function publishedWorksProjects(
  snapshot: ContentSnapshot,
): ResolvedProject[] {
  return snapshot.projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort - b.sort);
}

export function categoryBySlug(
  snapshot: ContentSnapshot,
  slug: string,
): ResolvedCategory | undefined {
  return snapshot.categories.find((c) => c.slug === slug);
}

export function categorySlugForProject(
  snapshot: ContentSnapshot,
  project: ResolvedProject,
): string {
  return (
    snapshot.categories.find((c) => c.id === project.category_id)?.slug ??
    project.category_id
  );
}

export function categoryLabel(snapshot: ContentSnapshot, categoryId: string): string {
  return snapshot.categories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function worksCategoryChips(
  snapshot: ContentSnapshot,
  projects: ResolvedProject[],
): WorksCategoryChip[] {
  const byCategory = new Map<string, number>();
  for (const project of projects) {
    const slug = categorySlugForProject(snapshot, project);
    byCategory.set(slug, (byCategory.get(slug) ?? 0) + 1);
  }
  const chips: WorksCategoryChip[] = [];
  for (const category of snapshot.categories) {
    const count = byCategory.get(category.slug) ?? 0;
    if (count === 0) {
      continue;
    }
    chips.push({ slug: category.slug, label: category.label, count });
  }
  return chips;
}

export function filterWorksByCategory(
  snapshot: ContentSnapshot,
  projects: ResolvedProject[],
  categorySlug: string,
): ResolvedProject[] {
  if (categorySlug === 'all') {
    return projects;
  }
  return projects.filter(
    (p) => categorySlugForProject(snapshot, p) === categorySlug,
  );
}

export function formatProjectNumber(sort: number): string {
  return String(sort).padStart(2, '0');
}

export function wrapDeckIndex(index: number, delta: -1 | 1, total: number): number {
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