import { Group, type Object3D } from 'three';

import type { ExploreMapProp, ExploreMapZone } from '../../../../content/schema/explore-map';
import { addDistrictProps, collectSpots, type PropSpots } from './explore-districts-mesh';
import { planCoast, pondPolygon, planDistrict, zoneKind, type DistrictPlan } from './explore-district-plan';
import { type Pt, pointInPolygon, roundPolygon } from './explore-geometry';
import { buildLandmark } from './explore-landmarks';
import type { ExploreMaterials } from './explore-map-materials';
import { uvToWorld } from './explore-map-uv';
import { buildRoads } from './explore-road-mesh';
import type { Avoid, Spot } from './explore-scatter';
import { TOP, buildTerrain, type TerrainZone } from './explore-terrain';

type MapZone = Pick<ExploreMapZone, 'id' | 'color' | 'polygon'>;

/** Roads sit a hair above the village slab so they never sink into a zone they cross. */
/** Landmarks are drawn larger than life so they read at the opening zoom. */
const LANDMARK_SCALE = 1.35;

export const ROAD_Y = TOP + 0.13;

export type CodeMap = {
  /** Height of the ground at (x, z): island top, a raised slab, or the pond surface. */
  groundAt(x: number, z: number): number;
  /** Things the set turns each frame (windmill sails). */
  spin: Object3D[];
  plans: DistrictPlan[];
};

const world = (p: [number, number]): Pt => {
  const { x, z } = uvToWorld(p[0], p[1]);
  return [x, z];
};

/** Props the data places by hand join the matching prop kind and keep generated props away from them. */
function dataProps(props: ExploreMapProp[]): { extras: Partial<PropSpots>; fixed: Pt[] } {
  const extras: Record<'trees' | 'houses' | 'rocks' | 'pads', Spot[]> = { trees: [], houses: [], rocks: [], pads: [] };
  const fixed: Pt[] = [];
  props.forEach((p, i) => {
    const [x, z] = world([p.u, p.v]);
    fixed.push([x, z]);
    const spot = { x, z, s: p.scale, rot: (i * 2.4) % (Math.PI * 2), c: i };
    if (p.kind === 'tree') extras.trees.push(spot);
    else if (p.kind === 'house') extras.houses.push(spot);
    else if (p.kind === 'rock') extras.rocks.push(spot);
    else extras.pads.push({ ...spot, s: p.scale * 2.4, c: 1 });
  });
  return { extras, fixed };
}

/**
 * The code-built island: sea and rounded landmass, a district per zone (props from the zone's kind and id, seeded),
 * a landmark each, ink-edged roads with bridges. Built once; the tier only changes prop counts and outlines.
 */
export function buildCodeMap(
  root: Group,
  zones: MapZone[],
  roads: [number, number][][],
  props: ExploreMapProp[],
  pinFeet: Pt[],
  mats: ExploreMaterials,
  low: boolean,
): CodeMap {
  const tz: TerrainZone[] = zones.map((z) => {
    const poly = z.polygon.map(world);
    return { id: z.id, color: z.color, poly, pond: zoneKind(z.id) === 'lake' ? roundPolygon(pondPolygon(poly), 3.2, 6) : null };
  });
  const roadsW = roads.map((r) => r.map(world));
  const terrain = buildTerrain(tz, mats);
  root.add(terrain.group);
  const avoid: Avoid = { roads: roadsW, pins: pinFeet, roadClear: 1.25, pinClear: 1.5 };
  const { extras, fixed } = dataProps(props);
  const plans = tz.map((z) =>
    planDistrict(z, avoid, low, fixed.filter((f) => pointInPolygon(f[0], f[1], z.poly)), z.pond),
  );
  const coast = planCoast(terrain.island, tz.map((z) => z.poly), avoid, low, fixed);
  addDistrictProps(root, collectSpots([...plans, coast], extras), terrain.groundAt, mats);
  const spin: Object3D[] = [];
  plans.forEach((plan, i) => {
    const pond = tz[i]!.pond;
    if (!plan.landmark) return;
    const [x, z] = plan.landmark;
    const c = pond ? pond.reduce((a, p) => [a[0] + p[0] / pond.length, a[1] + p[1] / pond.length], [0, 0]) : [x, z];
    const mark = buildLandmark(plan.kind, mats, [c[0]! - x, c[1]! - z]);
    mark.group.scale.setScalar(LANDMARK_SCALE);
    mark.group.position.set(x, terrain.groundAt(x, z) - 0.02, z);
    mark.group.rotation.y = plan.kind === 'lake' ? 0 : -0.35;
    root.add(mark.group);
    if (mark.spin) spin.push(mark.spin);
  });
  root.add(buildRoads(roadsW, tz.flatMap((z) => (z.pond ? [z.pond] : [])), ROAD_Y, mats));
  return { groundAt: terrain.groundAt, spin, plans };
}
