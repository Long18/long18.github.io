import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshToonMaterial } from 'three';

import type { JellyKit } from '../../actors/jelly-kit';
import { roadPoint, roadTangent } from './timeline-road-curve';

const ROAD = '#dedcd5';
const INK = '#14140f';
const HALF = 0.85;
const EDGE = 0.1;
const STEPS = 160;
const DASHES = 56;

/** Quad strip along the road between lateral offsets `a` and `b` for `u` in [from, to]; one strip per dash when `pieces` > 1. */
function strip(a: number, b: number, lift: number, from: number, to: number, pieces: number, fill: number): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const per = (to - from) / pieces;
  const steps = pieces === 1 ? STEPS : 2;
  for (let k = 0; k < pieces; k += 1) {
    const u0 = from + k * per;
    for (let s = 0; s <= steps; s += 1) {
      const u = u0 + (per * fill * s) / steps;
      const p = roadPoint(u);
      const { dx, dz } = roadTangent(u);
      pos.push(p.x - dz * a, p.y + lift, p.z + dx * a, p.x - dz * b, p.y + lift, p.z + dx * b);
      if (s > 0) {
        const i = (pos.length / 3) - 4;
        idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Flat road ribbon with ink edge lines and a dashed centre line; built once. */
export function buildRoadMesh(kit: JellyKit): { group: Group; dispose(): void } {
  const ramp = (kit.colors.yellow as MeshToonMaterial).gradientMap;
  const asphalt = new MeshToonMaterial({ color: ROAD, gradientMap: ramp, side: DoubleSide });
  const ink = new MeshBasicMaterial({ color: INK, side: DoubleSide });
  const geos = [
    strip(-HALF, HALF, 0.03, 0, 1, 1, 1),
    strip(-HALF - EDGE, -HALF, 0.04, 0, 1, 1, 1),
    strip(HALF, HALF + EDGE, 0.04, 0, 1, 1, 1),
    strip(-0.05, 0.05, 0.045, 0, 1, DASHES, 0.5),
  ];
  const group = new Group();
  geos.forEach((g, i) => {
    const mesh = new Mesh(g, i === 0 ? asphalt : ink);
    mesh.receiveShadow = i === 0;
    group.add(mesh);
  });
  return {
    group,
    dispose() {
      for (const g of geos) g.dispose();
      asphalt.dispose();
      ink.dispose();
    },
  };
}
