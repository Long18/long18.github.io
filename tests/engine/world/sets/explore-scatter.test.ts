import { describe, expect, it } from 'vitest';

import { distToPolyline, pointInPolygon, type Pt } from '../../../../src/engine/world/sets/explore/explore-geometry';
import { seededRandom } from '../../../../src/engine/world/sets/explore/explore-rng';
import { scatterInPolygon, type Avoid } from '../../../../src/engine/world/sets/explore/explore-scatter';

const poly: Pt[] = [[0, 0], [20, 0], [20, 16], [0, 16]];
const avoid: Avoid = { roads: [[[0, 8], [20, 8]]], pins: [[5, 4], [15, 12]], roadClear: 1.25, pinClear: 1.5 };

describe('scatterInPolygon', () => {
  it('is deterministic for a seed', () => {
    const a = scatterInPolygon(seededRandom('meadow'), poly, 30, avoid);
    const b = scatterInPolygon(seededRandom('meadow'), poly, 30, avoid);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(20);
  });

  it('stays inside the polygon and clear of roads and pins', () => {
    for (const s of scatterInPolygon(seededRandom('village'), poly, 60, avoid, { gap: 1 })) {
      expect(pointInPolygon(s.x, s.z, poly)).toBe(true);
      expect(distToPolyline(s.x, s.z, avoid.roads[0]!)).toBeGreaterThanOrEqual(avoid.roadClear);
      for (const p of avoid.pins) expect(Math.hypot(s.x - p[0], s.z - p[1])).toBeGreaterThanOrEqual(avoid.pinClear);
    }
  });

  it('keeps spots at least `gap` apart and out of `notIn`', () => {
    const pond: Pt[] = [[2, 2], [8, 2], [8, 6], [2, 6]];
    const spots = scatterInPolygon(seededRandom('lake'), poly, 40, avoid, { gap: 1.2, notIn: [pond] });
    for (const s of spots) expect(pointInPolygon(s.x, s.z, pond)).toBe(false);
    for (let i = 0; i < spots.length; i += 1) {
      for (let j = i + 1; j < spots.length; j += 1) {
        expect(Math.hypot(spots[i]!.x - spots[j]!.x, spots[i]!.z - spots[j]!.z)).toBeGreaterThanOrEqual(1.2);
      }
    }
  });

  it('returns fewer spots rather than looping when the polygon is full', () => {
    expect(scatterInPolygon(seededRandom(1), poly, 5000, avoid, { gap: 3 }).length).toBeLessThan(80);
  });
});
