import type { CategoryRow, ProfileRow, ProjectMediaRow, ProjectRow, SkillRow } from '../../content/schema';

function coverSrc(row: ProjectMediaRow): string | null {
  if (row.kind === 'video') return row.poster_path;
  return row.path ?? row.url;
}

export function coverByProject(rows: ProjectMediaRow[]): Map<string, string> {
  const covers = new Map<string, string>();
  const rank = new Map<string, number>();
  for (const row of rows) {
    if (row.slot !== 'cover') continue;
    const src = coverSrc(row);
    if (!src) continue;
    const previous = rank.get(row.project_id);
    if (previous !== undefined && previous <= row.sort) continue;
    rank.set(row.project_id, row.sort);
    covers.set(row.project_id, src);
  }
  return covers;
}

export function projectDownloadsLine(project: ProjectRow): string | null {
  const source = project.metrics.downloads.sources[0];
  if (!source) return null;
  const suffix = typeof source.value === 'number' ? `${source.value}+ downloads` : `${source.value} downloads`;
  return suffix;
}

export function buildFeaturedPicks(
  projects: ProjectRow[],
  covers: Map<string, string>,
): Array<{ project: ProjectRow; cover: string | null; order: number; total: number }> {
  const featured = projects
    .filter((p) => p.featured && p.published)
    .sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title));
  const total = featured.length;
  return featured.slice(0, 3).map((project, i) => ({
    project,
    cover: covers.get(project.id) ?? null,
    order: i + 1,
    total,
  }));
}

export function buildStackChips(skills: SkillRow[]): string[] {
  return skills
    .filter((s) => s.featured)
    .sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
    .map((s) => s.name);
}

export function buildExploreChips(
  projects: ProjectRow[],
  categories: CategoryRow[],
): string[] {
  const published = projects.filter((p) => p.published);
  const chips = [`All ${published.length}`];
  const cats = categories
    .filter((c) => c.published)
    .sort((a, b) => a.sort - b.sort);
  for (const cat of cats) {
    const n = published.filter((p) => p.category_id === cat.id).length;
    if (n === 0) continue;
    const slug = cat.slug.charAt(0).toUpperCase() + cat.slug.slice(1);
    chips.push(`${slug} ${n}`);
  }
  return chips;
}

export function primaryProfile(profiles: ProfileRow[]): ProfileRow | null {
  return profiles[0] ?? null;
}