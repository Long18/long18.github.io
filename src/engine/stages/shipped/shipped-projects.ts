import type { ContentSnapshot, ResolvedProject } from '../../../content/snapshot/build-snapshot';
import { stageDataShipped } from '../stage-data';

/** Featured projects in curated order; refs to missing projects are dropped. */
export function shippedProjects(snapshot: ContentSnapshot): ResolvedProject[] {
  const byId = new Map(snapshot.projects.map((p) => [p.id, p]));
  return stageDataShipped(snapshot).featuredRefs?.flatMap((r) => byId.get(r.ref_id) ?? []) ?? [];
}
