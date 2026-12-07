import { type Pt, centroid, polygonArea } from '@long18/engine-world/sets/explore/explore-geometry';
import { bestSpot, scatterInPolygon, type Avoid, type Spot } from '@long18/engine-world/sets/explore/explore-scatter';
import { hashString, seededRandom } from '@long18/engine-world/sets/explore/explore-rng';

export type ZoneKind = 'village' | 'meadow' | 'lake' | 'hills';
const KINDS: ZoneKind[] = ['village', 'meadow', 'lake', 'hills'];

/** District character from a zone id ("old-lake" is a lake); unknown ids pick one by hash so every zone still has character. */
export function zoneKind(id: string): ZoneKind {
  const s = id.toLowerCase();
  if (/lake|pond|water|sea/.test(s)) return 'lake';
  if (/hill|mount|peak|ridge/.test(s)) return 'hills';
  if (/village|town|city|street|market/.test(s)) return 'village';
  if (/meadow|field|park|farm|garden|grass/.test(s)) return 'meadow';
  return KINDS[hashString(s) % KINDS.length]!;
}

export type DistrictCounts = {
  houses: number;
  trees: number;
  blobs: number;
  tufts: number;
  flowers: number;
  rocks: number;
  pads: number;
  hills: number;
};

// Props per world unit² of zone area.
const DENSITY: Record<ZoneKind, Partial<Record<keyof DistrictCounts, number>>> = {
  village: { houses: 0.07, trees: 0.03, blobs: 0.02, tufts: 0.05, flowers: 0.03 },
  meadow: { houses: 0.008, trees: 0.025, blobs: 0.02, tufts: 0.18, flowers: 0.12, rocks: 0.01 },
  lake: { trees: 0.02, blobs: 0.01, tufts: 0.06, flowers: 0.02, pads: 0.05 },
  hills: { trees: 0.08, blobs: 0.005, tufts: 0.04, rocks: 0.035 },
};

/** How many of each prop a zone gets; tier `low` halves them. */
export function districtCounts(kind: ZoneKind, area: number, low: boolean): DistrictCounts {
  const out: DistrictCounts = { houses: 0, trees: 0, blobs: 0, tufts: 0, flowers: 0, rocks: 0, pads: 0, hills: 0 };
  const d = DENSITY[kind];
  for (const key of Object.keys(out) as (keyof DistrictCounts)[]) {
    const n = Math.round((d[key] ?? 0) * area);
    out[key] = low ? Math.ceil(n / 2) : n;
  }
  if (kind === 'hills') out.hills = low ? 2 : 3;
  return out;
}

export type DistrictPlan = {
  id: string;
  kind: ZoneKind;
  houses: Spot[];
  trees: Spot[];
  blobs: Spot[];
  tufts: Spot[];
  flowers: Spot[];
  rocks: Spot[];
  pads: Spot[];
  hills: Spot[];
  /** Null for the coast, which is not a district. */
  landmark: Pt | null;
};

/** The pond a lake zone holds: the zone polygon pulled in towards its centre, leaving a shore of land. */
export function pondPolygon(poly: Pt[]): Pt[] {
  return inset(poly, 0.62);
}

/**
 * Deterministic district: the same zone, roads and pins always give the same props. `pond` marks a lake's water
 * (props stay on the shore, lily pads float), `fixed` are data props already placed in the zone.
 */
export function planDistrict(
  zone: { id: string; poly: Pt[] },
  avoid: Avoid,
  low: boolean,
  fixed: Pt[] = [],
  pond: Pt[] | null = null,
): DistrictPlan {
  const kind = zoneKind(zone.id);
  const rand = seededRandom(zone.id);
  const n = districtCounts(kind, polygonArea(zone.poly), low);
  const land = pond ? { notIn: [pond] } : {};
  const taken: Pt[] = [...fixed];
  const place = (count: number, gap: number, scale: [number, number], colors = 1) => {
    const spots = scatterInPolygon(rand, zone.poly, count, avoid, { gap, scale, colors, taken, ...land });
    for (const s of spots) taken.push([s.x, s.z]);
    return spots;
  };
  // Landmark and hills first so the bulk props flow around them.
  const landmark = bestSpot(rand, inset(zone.poly, 0.85), avoid, pond ? [pond] : undefined);
  taken.push(landmark);
  const hills = kind === 'hills' ? place(n.hills, 4.2, [1.5, 2.2], 3) : [];
  return {
    id: zone.id,
    kind,
    hills,
    houses: place(n.houses, 2.1, [0.9, 1.35], 3),
    trees: place(n.trees, 1.4, [0.8, 1.4], 3),
    blobs: place(n.blobs, 1.4, [0.8, 1.3], 3),
    rocks: place(n.rocks, 1.1, [0.6, 1.2]),
    tufts: place(n.tufts, 0.7, [0.7, 1.3], 3),
    flowers: place(n.flowers, 0.6, [0.8, 1.2], 4),
    pads: pond ? scatterInPolygon(rand, pondPolygon(pond), n.pads, { ...avoid, pins: [] }, { gap: 1.1, scale: [0.7, 1.2] }) : [],
    landmark,
  };
}

function inset(poly: Pt[], k: number): Pt[] {
  const c = centroid(poly);
  return poly.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k] as Pt);
}

/** Trees, rocks and tufts on the strip of island between the districts and the beach, so the margin is not bare. */
export function planCoast(island: Pt[], zones: Pt[][], avoid: Avoid, low: boolean, fixed: Pt[] = []): DistrictPlan {
  const rand = seededRandom('coast');
  const margin = Math.max(0, polygonArea(island) - zones.reduce((a, z) => a + polygonArea(z), 0));
  const half = (n: number) => (low ? Math.ceil(n / 2) : n);
  const taken: Pt[] = [...fixed];
  const poly = inset(island, 0.93);
  const place = (n: number, gap: number, scale: [number, number], colors = 1) => {
    const spots = scatterInPolygon(rand, poly, half(Math.round(n * margin)), avoid, { gap, scale, colors, taken, notIn: zones.map((z) => inset(z, 1.04)) });
    for (const s of spots) taken.push([s.x, s.z]);
    return spots;
  };
  return {
    id: 'coast',
    kind: 'meadow',
    landmark: null,
    houses: [],
    hills: [],
    pads: [],
    trees: place(0.03, 1.5, [0.8, 1.3], 3),
    blobs: place(0.02, 1.5, [0.8, 1.3], 3),
    rocks: place(0.025, 1.3, [0.7, 1.4]),
    tufts: place(0.09, 0.8, [0.7, 1.3], 3),
    flowers: place(0.04, 0.7, [0.8, 1.2], 4),
  };
}
