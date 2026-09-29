import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';

export function findPublishedProject(
  snapshot: ContentSnapshot,
  slug: string,
): ResolvedProject | undefined {
  return snapshot.projects.find((p) => p.published && p.slug === slug);
}

export function categoryLabel(
  snapshot: ContentSnapshot,
  categoryId: string,
): string {
  return snapshot.categories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function nextPublishedProject(
  snapshot: ContentSnapshot,
  current: ResolvedProject,
): ResolvedProject | undefined {
  const ordered = snapshot.projects
    .filter((p) => p.published)
    .sort((a, b) => a.sort - b.sort);
  const idx = ordered.findIndex((p) => p.id === current.id);
  if (idx < 0 || idx >= ordered.length - 1) {
    return undefined;
  }
  return ordered[idx + 1];
}