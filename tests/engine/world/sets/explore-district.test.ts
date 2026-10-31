import { describe, expect, it } from 'vitest';

import { defaultExploreMapRow } from '../../../../src/content/explore-map-defaults';
import {
  districtCounts,
  planCoast,
  planDistrict,
  pondPolygon,
  zoneKind,
} from '../../../../src/engine/world/sets/explore/explore-district-plan';
import {
  bridgeSpans,
  distToPolyline,
  polygonArea,
  pointInPolygon,
  type Pt,
} from '../../../../src/engine/world/sets/explore/explore-geometry';
import { uvToWorld } from '../../../../src/engine/world/sets/explore/explore-map-uv';
import { buildTerrain, islandOutline, TOP, WATER_Y } from '../../../../src/engine/world/sets/explore/explore-terrain';
import { createExploreMaterials } from '../../../../src/engine/world/sets/explore/explore-map-materials';
import { explorePinUvFromIndex } from '../../../../src/content/explore-map-pin-layout';

const world = (p: [number, number]): Pt => {
  const { x, z } = uvToWorld(p[0], p[1]);
  return [x, z];
};
const zones = defaultExploreMapRow.zones.map((z) => ({ id: z.id, color: z.color, poly: z.polygon.map(world) }));
const roads = defaultExploreMapRow.roads.map((r) => r.map(world));
const pins = Array.from({ length: 31 }, (_, i) => world([explorePinUvFromIndex(i).u, explorePinUvFromIndex(i).v]));
const avoid = { roads, pins, roadClear: 1.25, pinClear: 1.5 };

describe('zoneKind', () => {
  it('reads the kind from the id and falls back to a stable pick', () => {
    expect(zoneKind('meadow')).toBe('meadow');
    expect(zoneKind('old-lake')).toBe('lake');
    expect(zoneKind('north-hills')).toBe('hills');
    expect(zoneKind('village')).toBe('village');
    expect(zoneKind('zone-7')).toBe(zoneKind('zone-7'));
  });
});

describe('districtCounts', () => {
  it('gives each kind its own character', () => {
    const a = 224;
    expect(districtCounts('village', a, false).houses).toBeGreaterThan(10);
    expect(districtCounts('meadow', a, false).tufts).toBeGreaterThan(districtCounts('village', a, false).tufts);
    expect(districtCounts('hills', a, false).hills).toBe(3);
    expect(districtCounts('lake', a, false).pads).toBeGreaterThan(5);
    expect(districtCounts('lake', a, false).houses).toBe(0);
  });

  it('halves instances on the low tier', () => {
    const hi = districtCounts('village', 224, false);
    const lo = districtCounts('village', 224, true);
    expect(lo.houses).toBe(Math.ceil(hi.houses / 2));
    expect(lo.tufts).toBeLessThanOrEqual(Math.ceil(hi.tufts / 2));
  });
});

describe('planDistrict', () => {
  it('is deterministic and keeps props off roads and pins', () => {
    for (const z of zones) {
      const pond = zoneKind(z.id) === 'lake' ? pondPolygon(z.poly) : null;
      const a = planDistrict(z, avoid, false, [], pond);
      expect(a).toEqual(planDistrict(z, avoid, false, [], pond));
      for (const s of [...a.houses, ...a.trees, ...a.blobs]) {
        expect(pointInPolygon(s.x, s.z, z.poly)).toBe(true);
        expect(distToPolyline(s.x, s.z, roads[0]!)).toBeGreaterThanOrEqual(avoid.roadClear);
        for (const p of pins) expect(Math.hypot(s.x - p[0], s.z - p[1])).toBeGreaterThanOrEqual(avoid.pinClear);
      }
    }
  });

  it('puts houses in the village, hills in the hills, lily pads on the pond only', () => {
    const plan = (id: string) => {
      const z = zones.find((q) => q.id === id)!;
      return planDistrict(z, avoid, false, [], id === 'lake' ? pondPolygon(z.poly) : null);
    };
    expect(plan('village').houses.length).toBeGreaterThan(6);
    expect(plan('hills').hills.length).toBeGreaterThan(0);
    expect(plan('lake').houses.length).toBe(0);
    const lake = zones.find((q) => q.id === 'lake')!;
    for (const s of plan('lake').pads) expect(pointInPolygon(s.x, s.z, pondPolygon(lake.poly))).toBe(true);
    for (const s of plan('lake').trees) expect(pointInPolygon(s.x, s.z, pondPolygon(lake.poly))).toBe(false);
  });

  it('seats one landmark inside its zone', () => {
    for (const z of zones) expect(pointInPolygon(...planDistrict(z, avoid, false).landmark!, z.poly)).toBe(true);
  });
});

describe('planCoast', () => {
  it('fills the margin outside the districts, clear of roads and pins', () => {
    const island = islandOutline(zones);
    const coast = planCoast(island, zones.map((z) => z.poly), avoid, false);
    expect(coast).toEqual(planCoast(island, zones.map((z) => z.poly), avoid, false));
    expect(coast.trees.length + coast.tufts.length).toBeGreaterThan(20);
    expect(coast.landmark).toBeNull();
    for (const s of [...coast.trees, ...coast.tufts, ...coast.rocks]) {
      expect(pointInPolygon(s.x, s.z, island)).toBe(true);
      for (const z of zones) expect(pointInPolygon(s.x, s.z, z.poly)).toBe(false);
      for (const p of pins) expect(Math.hypot(s.x - p[0], s.z - p[1])).toBeGreaterThanOrEqual(avoid.pinClear);
    }
  });
});

describe('bridgeSpans', () => {
  const water: Pt[] = [[8, -3], [12, -3], [12, 3], [8, 3]];
  it('finds the stretch of a road that crosses water', () => {
    const spans = bridgeSpans([[0, 0], [20, 0]], [water]);
    expect(spans).toHaveLength(1);
    expect(spans[0]![0][0]).toBeLessThan(8);
    expect(spans[0]![1][0]).toBeGreaterThan(12);
  });
  it('finds none for a dry road', () => {
    expect(bridgeSpans([[0, 10], [20, 10]], [water])).toHaveLength(0);
  });
});

describe('terrain', () => {
  const lake = zones.find((z) => z.id === 'lake')!;
  const withPond = zones.map((z) => ({ ...z, pond: z.id === 'lake' ? pondPolygon(z.poly) : null }));

  it('wraps every zone in a landmass with a margin', () => {
    const island = islandOutline(zones);
    for (const z of zones) for (const p of z.poly) expect(pointInPolygon(p[0], p[1], island)).toBe(true);
    expect(polygonArea(island)).toBeGreaterThan(polygonArea(zones[0]!.poly) * 4);
  });

  it('raises hills, recesses the lake', () => {
    const mats = createExploreMaterials(false);
    const t = buildTerrain(withPond, mats);
    const c = (id: string) => {
      const p = zones.find((z) => z.id === id)!.poly;
      return [(p[0]![0] + p[2]![0]) / 2, (p[0]![1] + p[2]![1]) / 2] as const;
    };
    expect(t.groundAt(...c('hills'))).toBeGreaterThan(TOP + 0.08);
    expect(t.groundAt(...c('lake'))).toBe(WATER_Y);
    expect(t.groundAt(-19, 0)).toBeCloseTo(TOP);
    expect(pointInPolygon(...c('lake'), pondPolygon(lake.poly))).toBe(true);
    mats.dispose();
  });
});
