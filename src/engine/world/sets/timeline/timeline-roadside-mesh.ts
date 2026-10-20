import { BackSide, ConeGeometry, CylinderGeometry, Group, InstancedMesh, MeshBasicMaterial, MeshToonMaterial, Object3D } from 'three';

import type { JellyKit } from '../../actors/jelly-kit';
import { roadPoint, roadTangent } from './timeline-road-curve';

const INK = '#14140f';
const TREES = 44;
const POSTS = 44;
const HULL = 1.12;

/** Deterministic 0..1 noise so the roadside is the same every build. */
const noise = (i: number) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

/** Trees (ink-outlined cones) and ink posts beside the road, so motion reads between signs. */
export function buildRoadsideMesh(kit: JellyKit): { group: Group; dispose(): void } {
  const ramp = (kit.colors.yellow as MeshToonMaterial).gradientMap;
  const cone = new ConeGeometry(0.5, 1.5, 7);
  const trunk = new CylinderGeometry(0.07, 0.09, 0.5, 6);
  const post = new CylinderGeometry(0.045, 0.045, 0.5, 5);
  const blue = new MeshToonMaterial({ color: '#6b8fae', gradientMap: ramp });
  const yellow = new MeshToonMaterial({ color: '#f6cf6b', gradientMap: ramp });
  const ink = new MeshBasicMaterial({ color: INK });
  const hull = new MeshBasicMaterial({ color: INK, side: BackSide });
  const leaves = [new InstancedMesh(cone, blue, TREES / 2), new InstancedMesh(cone, yellow, TREES / 2)];
  const hulls = new InstancedMesh(cone, hull, TREES);
  const trunks = new InstancedMesh(trunk, ink, TREES);
  const posts = new InstancedMesh(post, ink, POSTS);
  const o = new Object3D();
  const at = (u: number, side: number) => {
    const p = roadPoint(u);
    const { dx, dz } = roadTangent(u);
    o.position.set(p.x - dz * side, p.y, p.z + dx * side);
  };
  const counts = [0, 0];
  for (let i = 0; i < TREES; i += 1) {
    const u = 0.015 + (i / TREES) * 0.97;
    const side = i % 2 ? 2.6 + noise(i) * 3.4 : -(7 + noise(i) * 3);
    const k = 0.7 + noise(i + 99) * 0.6;
    at(u, side);
    o.rotation.set(0, noise(i + 7) * 6, 0);
    o.scale.setScalar(k);
    o.position.y += 0.5 * k + 0.8 * k;
    o.updateMatrix();
    leaves[i % 2]!.setMatrixAt(counts[i % 2]!++, o.matrix);
    o.scale.setScalar(k * HULL);
    o.updateMatrix();
    hulls.setMatrixAt(i, o.matrix);
    at(u, side);
    o.scale.setScalar(k);
    o.position.y += 0.25 * k;
    o.updateMatrix();
    trunks.setMatrixAt(i, o.matrix);
  }
  for (let i = 0; i < POSTS; i += 1) {
    at(0.01 + (i / POSTS) * 0.98, (i % 2 ? 1 : -1) * 1.25);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(1);
    o.position.y += 0.25;
    o.updateMatrix();
    posts.setMatrixAt(i, o.matrix);
  }
  const group = new Group();
  group.add(...leaves, hulls, trunks, posts);
  return {
    group,
    dispose() {
      for (const g of [cone, trunk, post]) g.dispose();
      for (const m of [blue, yellow, ink, hull]) m.dispose();
      for (const m of [...leaves, hulls, trunks, posts]) m.dispose();
    },
  };
}
