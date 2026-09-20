import {
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type SparksPoseParams = {
  entry: number;
  driftPhase: number;
};

export type SparksSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: SparksPoseParams) => void;
};

export function buildSparksSubject(ctx: StageContext, config: PlayerConfig): SparksSubject {
  const { palette, tracker } = ctx;
  const count = config.sparks.count;
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.accent,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const geo = tracker.track(new PlaneGeometry(0.02, 0.02));
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const [bx, by, bz] = config.sparks.box;
  const matrix = new Matrix4();
  const seeds: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const x = (Math.random() - 0.5) * bx;
    const y = (Math.random() - 0.5) * by;
    const z = (Math.random() - 0.5) * bz;
    seeds.push([x, y, z]);
    matrix.setPosition(x, y, z);
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  const group = new Group();
  group.add(mesh);
  group.visible = false;

  return {
    group,
    instanceCount: count,
    pose({ entry, driftPhase }) {
      group.visible = entry > 0.02;
      mat.opacity = 0.85 * entry;
      const lift = driftPhase * 0.12;
      for (let i = 0; i < count; i += 1) {
        const [sx, sy, sz] = seeds[i];
        const phase = i * 0.37;
        matrix.setPosition(
          sx + Math.sin(driftPhase + phase) * 0.04,
          sy + lift + (i % 7) * 0.01 * entry,
          sz,
        );
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}