import type { ContentSnapshot } from '@long18/content/snapshot/build-snapshot';
import { pondPolygon, zoneKind } from '@long18/engine-world/sets/explore/explore-district-plan';
import { type Pt, roundPolygon } from '@long18/engine-world/sets/explore/explore-geometry';
import { exploreMapData } from '@long18/engine-world/sets/explore/explore-map-data';
import { uvToWorld } from '@long18/engine-world/sets/explore/explore-map-uv';
import { adminPinOverride } from '@long18/engine-world/sets/explore/explore-pin-override';
import { timeRoadCurve } from '@long18/engine-world/sets/explore/explore-road-curve';
import { oldestFirst, timeRoadLayout, type RoadSpot, type YearPost } from '@long18/engine-world/sets/explore/explore-time-road-layout';

export type ExploreTown = {
  curve: Pt[];
  ponds: Pt[][];
  /** Oldest first. */
  spots: RoadSpot[];
  posts: YearPost[];
  byId: Map<string, RoadSpot>;
};

const cache = new WeakMap<ContentSnapshot, ExploreTown>();
/** The town the set last built; the guide's cast walks its road. */
export const exploreTownRef = { current: null as ExploreTown | null };

const world = (p: [number, number]): Pt => {
  const { x, z } = uvToWorld(p[0], p[1]);
  return [x, z];
};

/** Ponds the map's lake zones hold, in world units (shared by terrain, road and layout). */
export function pondsOf(zones: { id: string; polygon: [number, number][] }[]): Pt[][] {
  return zones.filter((z) => zoneKind(z.id) === 'lake').map((z) => roundPolygon(pondPolygon(z.polygon.map(world)), 3.2, 6));
}

/** Curve, buildings and year posts for a snapshot; an admin-moved pin beats the road spot, a default ring pin does not. */
export function exploreTown(snapshot: ContentSnapshot): ExploreTown {
  const hit = cache.get(snapshot);
  if (hit) return (exploreTownRef.current = hit);
  const ponds = pondsOf(exploreMapData(snapshot).zones);
  const curve = timeRoadCurve(ponds);
  const published = snapshot.projects.filter((p) => p.published);
  const { spots, posts } = timeRoadLayout(published, curve);
  const bySort = [...published].sort((a, b) => a.sort - b.sort);
  const byId = new Map<string, RoadSpot>();
  for (const spot of spots) {
    const index = bySort.findIndex((p) => p.id === spot.id);
    const moved = adminPinOverride(snapshot.explorePins.find((p) => p.project_id === spot.id), index);
    if (moved) {
      const { x, z } = uvToWorld(moved.u, moved.v);
      const near = nearest(curve, x, z);
      byId.set(spot.id, { ...spot, x, z, s: near.s, facing: Math.atan2(near.x - x, near.z - z) });
    } else byId.set(spot.id, spot);
  }
  const town = { curve, ponds, spots: oldestFirst(published).map((p) => byId.get(p.id)!), posts, byId };
  cache.set(snapshot, town);
  return (exploreTownRef.current = town);
}

/** Arc length and point of the curve nearest (x, z); coarse is enough for facing and the guide's stop. */
function nearest(curve: Pt[], x: number, z: number) {
  let best = { s: 0, x: curve[0]![0], z: curve[0]![1] };
  let bestD = Infinity;
  let s = 0;
  for (let i = 0; i < curve.length; i += 1) {
    const p = curve[i]!;
    if (i > 0) s += Math.hypot(p[0] - curve[i - 1]![0], p[1] - curve[i - 1]![1]);
    const d = Math.hypot(p[0] - x, p[1] - z);
    if (d < bestD) {
      bestD = d;
      best = { s, x: p[0], z: p[1] };
    }
  }
  return best;
}

