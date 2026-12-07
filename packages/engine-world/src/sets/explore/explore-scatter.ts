import { distToPolyline, pointInPolygon, type Pt } from '@long18/engine-world/sets/explore/explore-geometry';

/** What placed props must keep clear of: road centre lines and pin foot points. */
export type Avoid = { roads: Pt[][]; pins: Pt[]; roadClear: number; pinClear: number };

/** One placed prop: position, uniform scale, yaw, palette index and an optional lift above the ground. */
export type Spot = { x: number; z: number; s: number; rot: number; c: number; dy?: number };

export function isClear(x: number, z: number, avoid: Avoid, extra = 0): boolean {
  for (const r of avoid.roads) if (distToPolyline(x, z, r) < avoid.roadClear + extra) return false;
  for (const p of avoid.pins) if (Math.hypot(x - p[0], z - p[1]) < avoid.pinClear + extra) return false;
  return true;
}

/** Seeded rejection scatter inside `poly`, at least `gap` apart from each other and from `avoid`; may return fewer than `count`. */
export function scatterInPolygon(
  rand: () => number,
  poly: Pt[],
  count: number,
  avoid: Avoid,
  opts: { gap?: number; scale?: [number, number]; colors?: number; taken?: Pt[]; notIn?: Pt[][] } = {},
): Spot[] {
  const { gap = 0.8, scale = [0.8, 1.2], colors = 1, taken = [], notIn } = opts;
  const xs = poly.map((p) => p[0]);
  const zs = poly.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const out: Spot[] = [];
  const near = (x: number, z: number) =>
    out.some((o) => Math.hypot(o.x - x, o.z - z) < gap) || taken.some((t) => Math.hypot(t[0] - x, t[1] - z) < gap);
  for (let tries = 0; out.length < count && tries < count * 30; tries += 1) {
    const x = x0 + rand() * (x1 - x0);
    const z = z0 + rand() * (z1 - z0);
    if (!pointInPolygon(x, z, poly) || (notIn && notIn.some((n) => pointInPolygon(x, z, n)))) continue;
    if (!isClear(x, z, avoid, gap * 0.25) || near(x, z)) continue;
    out.push({ x, z, s: scale[0] + rand() * (scale[1] - scale[0]), rot: rand() * Math.PI * 2, c: Math.floor(rand() * colors) });
  }
  return out;
}

/** The candidate with the most room to the nearest pin and road; used to seat one landmark per zone. */
export function bestSpot(rand: () => number, poly: Pt[], avoid: Avoid, notIn?: Pt[][], tries = 40): Pt {
  const xs = poly.map((p) => p[0]);
  const zs = poly.map((p) => p[1]);
  let best: Pt = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  let score = -1;
  for (let i = 0; i < tries; i += 1) {
    const x = Math.min(...xs) + rand() * (Math.max(...xs) - Math.min(...xs));
    const z = Math.min(...zs) + rand() * (Math.max(...zs) - Math.min(...zs));
    if (!pointInPolygon(x, z, poly) || (notIn && notIn.some((n) => pointInPolygon(x, z, n)))) continue;
    let room = Infinity;
    for (const r of avoid.roads) room = Math.min(room, distToPolyline(x, z, r));
    for (const p of avoid.pins) room = Math.min(room, Math.hypot(x - p[0], z - p[1]));
    if (room > score) {
      score = room;
      best = [x, z];
    }
  }
  return best;
}
