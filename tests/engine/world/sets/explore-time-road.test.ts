import { describe, expect, it } from 'vitest';

import { explorePinUvFromIndex } from '../../../../src/content/explore-map-pin-layout';
import { loadSnapshot } from '../../../../src/content/snapshot/load-snapshot';
import { offsetPolygon, pointInPolygon } from '../../../../src/engine/world/sets/explore/explore-geometry';
import { uvToWorld } from '../../../../src/engine/world/sets/explore/explore-map-uv';
import { exploreTown, pondsOf } from '../../../../src/engine/world/sets/explore/explore-town';
import { adminPinOverride } from '../../../../src/engine/world/sets/explore/explore-pin-override';
import { curveAt, curveLength, timeRoadCurve, HARBOUR } from '../../../../src/engine/world/sets/explore/explore-road-curve';
import { MIN_GAP, oldestFirst, timeRoadLayout } from '../../../../src/engine/world/sets/explore/explore-time-road-layout';
import { defaultExploreMapRow } from '../../../../src/content/explore-map-defaults';
import { islandOutline } from '../../../../src/engine/world/sets/explore/explore-terrain';
import type { Pt } from '../../../../src/engine/world/sets/explore/explore-geometry';

const snapshot = loadSnapshot('en');
const published = snapshot.projects.filter((p) => p.published);
const ponds = pondsOf(defaultExploreMapRow.zones);
const curve = timeRoadCurve(ponds);
const { spots, posts } = timeRoadLayout(published, curve);
const zones = defaultExploreMapRow.zones.map((z) => ({
  poly: z.polygon.map((p) => {
    const w = uvToWorld(p[0], p[1]);
    return [w.x, w.z] as Pt;
  }),
}));
const land = offsetPolygon(islandOutline(zones), -1.5);

describe('timeRoadLayout', () => {
  it('runs from the harbour inwards and is long enough for every building', () => {
    expect(Math.hypot(curve[0]![0] - HARBOUR[0], curve[0]![1] - HARBOUR[1])).toBeLessThan(0.01);
    expect(Math.hypot(...curve.at(-1)!)).toBeLessThan(5);
    expect(curveLength(curve)).toBeGreaterThan(published.length * 2.5);
  });

  it('puts projects in chronological order along the road, oldest at the harbour', () => {
    const order = oldestFirst(published).map((p) => p.id);
    expect(spots.map((s) => s.id)).toEqual(order);
    for (let i = 1; i < spots.length; i += 1) expect(spots[i]!.s).toBeGreaterThan(spots[i - 1]!.s);
    const started = order.map((id) => published.find((p) => p.id === id)!.started_on);
    expect([...started].sort()).toEqual(started);
  });

  it('breaks ties on started_on by the higher sort first', () => {
    const tie = [
      { id: 'a', started_on: '2023-01', sort: 3 },
      { id: 'b', started_on: '2023-01', sort: 9 },
      { id: 'c', started_on: '2022', sort: 1 },
    ];
    expect(oldestFirst(tie).map((p) => p.id)).toEqual(['c', 'b', 'a']);
  });

  it('alternates sides and faces the road', () => {
    spots.forEach((s, i) => expect(s.side).toBe(i % 2 === 0 ? 1 : -1));
    for (const s of spots) {
      const c = curveAt(curve, s.s);
      const want = [c.x - s.x, c.z - s.z];
      const l = Math.hypot(want[0]!, want[1]!);
      expect(Math.sin(s.facing) * (want[0]! / l) + Math.cos(s.facing) * (want[1]! / l)).toBeGreaterThan(0.99);
    }
  });

  it('never overlaps two buildings', () => {
    for (let i = 0; i < spots.length; i += 1)
      for (let j = i + 1; j < spots.length; j += 1)
        expect(Math.hypot(spots[i]!.x - spots[j]!.x, spots[i]!.z - spots[j]!.z)).toBeGreaterThanOrEqual(MIN_GAP - 1e-6);
  });

  it('keeps every building and post on land, off the ponds', () => {
    for (const s of [...spots, ...posts]) {
      expect(pointInPolygon(s.x, s.z, land)).toBe(true);
      for (const pond of ponds) expect(pointInPolygon(s.x, s.z, pond)).toBe(false);
    }
  });

  it('stands one year post where each year begins, in order', () => {
    const years = [...new Set(oldestFirst(published).map((p) => p.started_on.slice(0, 4)))];
    expect(posts.map((p) => p.year)).toEqual(years);
  });

  it('lays out one project, none and ties without throwing', () => {
    expect(timeRoadLayout([], curve).spots).toEqual([]);
    expect(timeRoadLayout([{ id: 'x', started_on: '2024', sort: 1 }], curve).spots).toHaveLength(1);
  });
});

describe('admin pin overrides', () => {
  it('ignores a pin that still holds the ring layout for its index', () => {
    expect(adminPinOverride({ project_id: 'p', zone_id: null, ...explorePinUvFromIndex(4) }, 4)).toBeNull();
    expect(adminPinOverride(undefined, 0)).toBeNull();
  });
  it('honours any other (u, v)', () => {
    expect(adminPinOverride({ project_id: 'p', zone_id: null, u: 0.3, v: 0.3 }, 4)).toEqual({ u: 0.3, v: 0.3 });
  });
  it('keeps seeded pins on the road and moves only an edited one', () => {
    const base = exploreTown(snapshot);
    expect(base.byId.get(spots[3]!.id)).toEqual(spots[3]);
    const edited = { ...snapshot, explorePins: snapshot.explorePins.map((p, i) => (i === 2 ? { ...p, u: 0.5, v: 0.5 } : p)) };
    const moved = exploreTown(edited);
    const id = snapshot.explorePins[2]!.project_id;
    expect(moved.byId.get(id)).toMatchObject({ x: 0, z: 0 });
    expect(moved.byId.get(spots[3]!.id)).toEqual(spots[3]);
  });
});
