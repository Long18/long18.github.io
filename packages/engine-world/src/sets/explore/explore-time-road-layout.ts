import type { Pt } from './explore-geometry';
import { HILLTOP, curveAt } from './explore-road-curve';

/** Minimal project shape needed for road layout: id, start date, and sort order. */
export type TimedProject = { id: string; started_on: string; sort: number };

/** One building beside the road: arc length `s`, ground position, the side of the road (+1 left, -1 right) and the yaw that faces it. */
export type RoadSpot = { id: string; s: number; x: number; z: number; side: 1 | -1; facing: number };
/** A year milestone post beside the road, where a year's first project begins. */
export type YearPost = { year: string; s: number; x: number; z: number };

/** Centre of a building from the road centre line, in world units at the nominal sign scale. */
export const ROAD_OFFSET = 3.7;
/** Free road before the first building (the harbour pier). */
const HEAD = 3;
/** Road inside this radius of the hilltop stays free: it is the climb. */
const CLIMB = 6;
/** Buildings never stand closer than this (their bodies are about this wide on screen at the opening zoom). */
export const MIN_GAP = 2.4;
/** Extra road at each new year, where its milestone post stands. */
const YEAR_GAP = 2.6;

/** Oldest first: by started_on, then the higher `sort` (shown later in lists) first, then id. */
export function oldestFirst<T extends TimedProject>(projects: readonly T[]): T[] {
  return [...projects].sort((a, b) => a.started_on.localeCompare(b.started_on) || b.sort - a.sort || a.id.localeCompare(b.id));
}

/** Narrow a project array to those with the minimal TimedProject fields. */
export function asTimedProjects<T extends TimedProject>(projects: readonly T[]): readonly TimedProject[] {
  return projects as readonly TimedProject[];
}

/** Arc length where the road first comes within `CLIMB` of the hilltop. */
function climbStart(curve: Pt[]): number {
  let s = 0;
  for (let i = 1; i < curve.length; i += 1) {
    if (Math.hypot(curve[i]![0] - HILLTOP[0], curve[i]![1] - HILLTOP[1]) < CLIMB) return s;
    s += Math.hypot(curve[i]![0] - curve[i - 1]![0], curve[i]![1] - curve[i - 1]![1]);
  }
  return s;
}

const yearOf = (p: TimedProject) => p.started_on.slice(0, 4);

/**
 * Where each project's building and each year's post stand along `curve`: chronological along the road, buildings
 * alternating sides, an extra gap before every new year. Pure; positions depend only on the order and the curve.
 */
export function timeRoadLayout(
  projects: readonly TimedProject[],
  curve: Pt[],
): { spots: RoadSpot[]; posts: YearPost[] } {
  const order = oldestFirst(projects);
  const years = order.filter((p, i) => i === 0 || yearOf(p) !== yearOf(order[i - 1]!)).length;
  const room = Math.max(1, climbStart(curve) - HEAD - YEAR_GAP * (years - 1));
  const step = order.length > 1 ? room / (order.length - 1) : 0;
  const at = (arc: number, side: 1 | -1, id: string): RoadSpot => {
    const c = curveAt(curve, arc);
    const nx = -c.tz * side;
    const nz = c.tx * side;
    return { id, s: arc, x: c.x + nx * ROAD_OFFSET, z: c.z + nz * ROAD_OFFSET, side, facing: Math.atan2(-nx, -nz) };
  };
  const spots: RoadSpot[] = [];
  const posts: YearPost[] = [];
  let s = order.length > 1 ? HEAD : HEAD + room / 2;
  order.forEach((p, i) => {
    if (i > 0 && yearOf(p) !== yearOf(order[i - 1]!)) s += YEAR_GAP;
    if (i === 0 || yearOf(p) !== yearOf(order[i - 1]!)) {
      const postS = s - (i === 0 ? 1.8 : (step + YEAR_GAP) / 2);
      const pt = curveAt(curve, postS);
      posts.push({ year: yearOf(p), s: postS, x: pt.x - pt.tz * 1.25, z: pt.z + pt.tx * 1.25 });
    }
    const side = i % 2 === 0 ? 1 : -1;
    // Slide on along the road until no earlier building is closer than MIN_GAP (inner bends crowd the inner side).
    let spot = at(s, side, p.id);
    for (let guard = 0; guard < 400 && spots.some((o) => Math.hypot(o.x - spot.x, o.z - spot.z) < MIN_GAP); guard += 1) {
      s += 0.1;
      spot = at(s, side, p.id);
    }
    spots.push(spot);
    s += step;
  });
  return { spots, posts };
}
