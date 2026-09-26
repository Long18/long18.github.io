import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import { stageRefs } from '../../content/stage-copy';
import type { ExploreMarkerCategory, ExploreViewData } from './explore/explore-data';
import type { ShippedViewData } from './shipped/shipped-view';
import type { StackCoinSkill } from './stack/stack-data';
import type { StackViewData } from './stack/stack-view';
import type { TimelineViewData } from './timeline/timeline-view';

const stackCoinGroups = new Set<StackCoinSkill['group']>(['engine', 'language', 'tool']);

function resolveByRefTable<T extends { id: string }>(
  snapshot: ContentSnapshot,
  stageId: string,
  slot: string,
  table: string,
  rows: T[],
): T[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const out: T[] = [];
  for (const ref of stageRefs(snapshot, stageId, slot)) {
    if (ref.ref_table !== table) continue;
    const row = byId.get(ref.ref_id);
    if (row) out.push(row);
  }
  return out;
}

function skillToCoin(skill: ContentSnapshot['skills'][number]): StackCoinSkill | null {
  const group = skill.group;
  if (!stackCoinGroups.has(group as StackCoinSkill['group'])) return null;
  return {
    id: skill.id,
    name: skill.name,
    group: group as StackCoinSkill['group'],
    icon: skill.icon,
    mark: skill.mark,
  };
}

function exploreCategory(slug: string): ExploreMarkerCategory {
  if (slug === 'game' || slug === 'web' || slug === 'app') return slug;
  return 'web';
}

function exploreMarkersFromProjects(
  snapshot: ContentSnapshot,
  projects: ResolvedProject[],
): ExploreViewData['markers'] {
  const categorySlug = new Map(snapshot.categories.map((c) => [c.id, c.slug]));
  return projects.map((project) => ({
    id: project.id,
    category: exploreCategory(categorySlug.get(project.category_id) ?? 'web'),
  }));
}

export function stageDataShipped(snapshot: ContentSnapshot): ShippedViewData {
  const featured = resolveByRefTable(snapshot, 'shipped', 'featured', 'project', snapshot.projects);
  return {
    featuredRefs: featured.map((project) => ({ ref_table: 'project', ref_id: project.id })),
  };
}

export function stageDataStack(snapshot: ContentSnapshot): StackViewData {
  const skills = resolveByRefTable(snapshot, 'stack', 'coins', 'skill', snapshot.skills);
  const coins = skills
    .map((skill) => skillToCoin(skill))
    .filter((coin): coin is StackCoinSkill => coin !== null);
  return { coins };
}

export function stageDataTimeline(snapshot: ContentSnapshot): TimelineViewData {
  const entries = resolveByRefTable(
    snapshot,
    'timeline',
    'entries',
    'experience',
    snapshot.experience,
  );
  return { entryCount: entries.length };
}

export function stageDataExplore(snapshot: ContentSnapshot): ExploreViewData {
  const published = snapshot.projects
    .filter((project) => project.published)
    .slice()
    .sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
  return { markers: exploreMarkersFromProjects(snapshot, published) };
}