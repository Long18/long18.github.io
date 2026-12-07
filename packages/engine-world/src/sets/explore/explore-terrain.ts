import { Color, Group, Mesh, type BufferGeometry } from 'three';

import { inkShell } from '@long18/engine-world/actors/ink-shell';
import { type Pt, centroid, convexHull, offsetPolygon, pointInPolygon, roundPolygon } from '@long18/engine-world/sets/explore/explore-geometry';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { BEACH, FOAM, INK, ISLAND_TOP, SAND, SEA, SHALLOWS } from '@long18/engine-world/sets/explore/explore-palette';
import { flatGeometry, slabGeometry } from '@long18/engine-world/sets/explore/explore-shape';
import { zoneKind, type ZoneKind } from '@long18/engine-world/sets/explore/explore-district-plan';

export const TOP = 0.45;
export const WATER_Y = 0.1;
/** Roads sit a hair above the highest district slab so they never sink into a zone they cross. */
export const ROAD_Y = TOP + 0.15;
const DEPTH = 0.95;
const SHORE = 4.2;
const SLAB_H: Record<ZoneKind, number> = { village: 0.1, meadow: 0.06, lake: 0.06, hills: 0.12 };

export type TerrainZone = { id: string; color: string; poly: Pt[]; pond: Pt[] | null };

export type Terrain = {
  group: Group;
  island: Pt[];
  /** Height of the ground a pin or prop stands on at (x, z). */
  groundAt(x: number, z: number): number;
};

const darker = (hex: string, k: number) => `#${new Color(hex).lerp(new Color(INK), k).getHexString()}`;

/** Rounded landmass round every zone, with a wobble so it reads as an island and not a card. */
export function islandOutline(zones: { poly: Pt[] }[]): Pt[] {
  const hull = convexHull(zones.flatMap((z) => z.poly));
  const rounded = roundPolygon(offsetPolygon(hull, SHORE), 9, 8);
  const c = centroid(rounded);
  return rounded.map(([x, z]) => {
    const a = Math.atan2(z - c[1], x - c[0]);
    const k = 0.9 + Math.sin(a * 3 + 0.7) * 0.5 + Math.sin(a * 5 + 2.1) * 0.35 + Math.sin(a * 9 + 1.3) * 0.12; // outward only, so zones never poke out
    const l = Math.hypot(x - c[0], z - c[1]) || 1;
    return [x + ((x - c[0]) / l) * k, z + ((z - c[1]) / l) * k] as Pt;
  });
}

/** Sea, shoreline rings, island slab with a pond hole per lake, one raised slab per zone, all with ink edges. */
export function buildTerrain(zones: TerrainZone[], mats: ExploreMaterials): Terrain {
  const group = new Group();
  const island = islandOutline(zones);
  const kinds = zones.map((z) => zoneKind(z.id));
  const flat = (geom: BufferGeometry, color: string, y: number) => {
    const m = new Mesh(geom, mats.toon(color));
    m.position.y = y;
    group.add(m);
    return m;
  };
  flat(flatGeometry([[-150, -150], [150, -150], [150, 150], [-150, 150]]), SEA, 0.04);
  flat(flatGeometry(offsetPolygon(island, 2.4)), SHALLOWS, 0.05);
  flat(flatGeometry(offsetPolygon(island, 1.1)), FOAM, 0.06);

  const ponds = zones.flatMap((z) => (z.pond ? [z.pond] : []));
  const sides = mats.toon(darker(ISLAND_TOP, 0.18));
  const base = new Mesh(slabGeometry(island, DEPTH, 0.14, ponds), [mats.toon(ISLAND_TOP), sides]);
  base.position.y = TOP - DEPTH;
  group.add(base);
  if (mats.outline) {
    const hull = new Mesh(inkShell(base.geometry, 0.3), mats.outline);
    hull.position.copy(base.position);
    group.add(hull);
  }

  // Pale beach strip just inside the coast.
  const beach = new Mesh(flatGeometry(island, [offsetPolygon(island, -1.5)]), mats.toon(BEACH));
  beach.position.y = TOP + 0.006;
  group.add(beach);

  zones.forEach((z, i) => {
    const kind = kinds[i]!;
    const poly = roundPolygon(offsetPolygon(z.poly, -0.2), 2.2, 6);
    const top = z.pond ? SAND : z.color;
    const slab = new Mesh(slabGeometry(poly, SLAB_H[kind], 0.02, z.pond ? [z.pond] : []), [mats.toon(top), mats.toon(darker(top, 0.22))]);
    slab.position.y = TOP;
    group.add(slab);
    // Thin ink ring just outside the slab foot so each district reads as its own patch.
    const ring = new Mesh(flatGeometry(offsetPolygon(poly, 0.13), [poly]), mats.ink);
    ring.position.y = TOP + 0.012;
    group.add(ring);
    if (z.pond) {
      flat(flatGeometry(z.pond), z.color, WATER_Y + 0.01);
      const edge = new Mesh(flatGeometry(offsetPolygon(z.pond, 0.14), [z.pond]), mats.ink);
      edge.position.y = TOP + SLAB_H[kind] + 0.012;
      group.add(edge);
    }
  });

  const groundAt = (x: number, z: number) => {
    for (let i = 0; i < zones.length; i += 1) {
      const zone = zones[i]!;
      if (zone.pond && pointInPolygon(x, z, zone.pond)) return WATER_Y;
      if (pointInPolygon(x, z, zone.poly)) return TOP + SLAB_H[kinds[i]!];
    }
    return TOP;
  };
  return { group, island, groundAt };
}
