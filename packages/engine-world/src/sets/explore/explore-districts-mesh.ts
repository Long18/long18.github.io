import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import type { DistrictPlan } from '@long18/engine-world/sets/explore/explore-district-plan';
import { addInstances } from '@long18/engine-world/sets/explore/explore-instances';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { BLOOMS, FOLIAGE, HILLS, PADS, ROOFS, STONE, TRUNK, WALLS } from '@long18/engine-world/sets/explore/explore-palette';
import type { Spot } from '@long18/engine-world/sets/explore/explore-scatter';

const TIERS: [number, number][] = [
  [1, 0],
  [0.68, 0.53],
  [0.4, 0.9],
];

/** Spots collected across every district, so each prop kind is one InstancedMesh. */
export type PropSpots = {
  houses: Spot[];
  trees: Spot[];
  blobs: Spot[];
  tufts: Spot[];
  flowers: Spot[];
  rocks: Spot[];
  pads: Spot[];
  hills: Spot[];
};

export function collectSpots(plans: DistrictPlan[], extras: Partial<PropSpots>): PropSpots {
  const all = (k: keyof PropSpots) => [...plans.flatMap((p) => p[k]), ...(extras[k] ?? [])];
  return {
    houses: all('houses').map((s) => ({ ...s, rot: Math.round(s.rot / (Math.PI / 2)) * (Math.PI / 2) + ((s.c % 3) - 1) * 0.08 })),
    trees: all('trees'),
    blobs: all('blobs'),
    tufts: all('tufts'),
    flowers: all('flowers'),
    rocks: all('rocks'),
    pads: all('pads'),
    hills: all('hills'),
  };
}

const tuft = () =>
  mergeGeometries([
    new ConeGeometry(0.06, 0.34, 4).translate(0, 0.17, 0),
    new ConeGeometry(0.05, 0.26, 4).rotateZ(0.5).translate(-0.1, 0.12, 0),
    new ConeGeometry(0.05, 0.26, 4).rotateZ(-0.5).translate(0.1, 0.12, 0.02),
  ]) as BufferGeometry;

/** Houses, trees, tufts, flowers, rocks, hill tiers and lily pads: one instanced mesh (and ink twin) per kind. */
export function addDistrictProps(group: Group, spots: PropSpots, ground: (x: number, z: number) => number, mats: ExploreMaterials): void {
  const g = new Group();
  const base = { ground };
  addInstances(g, new BoxGeometry(0.9, 0.6, 0.8).translate(0, 0.3, 0), spots.houses, mats, { ...base, palette: WALLS, ink: 0.06 });
  addInstances(g, new ConeGeometry(0.78, 0.5, 4).rotateY(Math.PI / 4).translate(0, 0.85, 0), spots.houses.map((s) => ({ ...s, c: s.c + 1 })), mats, {
    ...base,
    palette: ROOFS,
    ink: 0.06,
  });
  const trunks = [...spots.trees, ...spots.blobs];
  addInstances(g, new CylinderGeometry(0.07, 0.1, 0.4, 6).translate(0, 0.2, 0), trunks, mats, { ...base, palette: [TRUNK], ink: 0.04 });
  addInstances(g, new ConeGeometry(0.4, 1.0, 7).translate(0, 0.85, 0), spots.trees, mats, { ...base, palette: FOLIAGE, ink: 0.06 });
  addInstances(g, new IcosahedronGeometry(0.42, 1).translate(0, 0.7, 0), spots.blobs, mats, { ...base, palette: FOLIAGE, ink: 0.06 });
  addInstances(g, tuft(), spots.tufts, mats, { ...base, palette: FOLIAGE });
  addInstances(g, new SphereGeometry(0.1, 6, 4).translate(0, 0.14, 0), spots.flowers, mats, { ...base, palette: BLOOMS });
  addInstances(g, new IcosahedronGeometry(0.32, 0).translate(0, 0.14, 0), spots.rocks, mats, { ...base, palette: [STONE], ink: 0.05, stretch: [1, 0.7, 0.9] });
  TIERS.forEach(([k, lift], i) => {
    const tier = spots.hills.map((s) => ({ ...s, s: s.s * k, dy: s.s * lift - 0.02, c: i }));
    addInstances(g, new CylinderGeometry(0.72, 1, 0.55, 16).translate(0, 0.275, 0), tier, mats, { ...base, palette: HILLS, ink: 0.06, sink: 0 });
  });
  addInstances(g, new CylinderGeometry(0.5, 0.5, 0.05, 12).translate(0, 0.03, 0), spots.pads, mats, { ...base, palette: PADS, ink: 0.05, sink: 0 });
  group.add(g);
}
