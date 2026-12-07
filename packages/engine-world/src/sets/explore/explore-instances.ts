import { Color, InstancedMesh, Matrix4, Quaternion, Vector3, type BufferGeometry, type Group } from 'three';

import { inkShell } from '@long18/engine-world/actors/ink-shell';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import type { Spot } from '@long18/engine-world/sets/explore/explore-scatter';

const m4 = new Matrix4();
const q = new Quaternion();
const pos = new Vector3();
const scl = new Vector3();
const up = new Vector3(0, 1, 0);
const col = new Color();

export type InstanceOpts = {
  /** Ground height under a spot. */
  ground: (x: number, z: number) => number;
  /** One colour per palette index; omit for the geometry's own white. */
  palette?: string[];
  /** Ink shell thickness in unit-geometry space; 0 or tier `low` draws no outline. */
  ink?: number;
  /** Non-uniform scale on top of the spot's own. */
  stretch?: [number, number, number];
  /** Sink below the ground, so bases do not float on a slab edge. */
  sink?: number;
};

/**
 * One InstancedMesh for every spot of one prop kind (plus an ink-shell twin sharing its matrices), added to `group`.
 * Built once; nothing here runs per frame.
 */
export function addInstances(group: Group, geometry: BufferGeometry, spots: Spot[], mats: ExploreMaterials, opts: InstanceOpts): void {
  if (spots.length === 0) return;
  const { ground, palette, ink = 0, stretch = [1, 1, 1], sink = 0.02 } = opts;
  const mesh = new InstancedMesh(geometry, mats.tint, spots.length);
  spots.forEach((s, i) => {
    q.setFromAxisAngle(up, s.rot);
    pos.set(s.x, ground(s.x, s.z) - sink + (s.dy ?? 0), s.z);
    scl.set(s.s * stretch[0], s.s * stretch[1], s.s * stretch[2]);
    mesh.setMatrixAt(i, m4.compose(pos, q, scl));
    if (palette) mesh.setColorAt(i, col.set(palette[s.c % palette.length]!));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  if (ink > 0 && mats.outline) {
    const hull = new InstancedMesh(inkShell(geometry, ink), mats.outline, spots.length);
    hull.instanceMatrix = mesh.instanceMatrix;
    hull.frustumCulled = false;
    group.add(hull);
  }
}
