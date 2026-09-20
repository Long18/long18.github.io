import {
  AdditiveBlending,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { ShippedConfig } from '../shipped-config';

export type DustPoseParams = {
  visible: number;
  driftPhase: number;
};

export type DustSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: DustPoseParams) => void;
};

export function buildDustSubject(ctx: StageContext, config: ShippedConfig): DustSubject {
  const { palette, tracker } = ctx;
  const count = config.dust.count;
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.accentStrong,
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
    }),
  );
  const geo = tracker.track(new PlaneGeometry(0.018, 0.018));
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const matrix = new Matrix4();
  const seeds: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const x = (Math.random() - 0.5) * 5;
    const y = (Math.random() - 0.5) * 3;
    const z = (Math.random() - 0.5) * 4;
    seeds.push([x, y, z]);
    matrix.setPosition(x, y, z);
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    instanceCount: count,
    pose({ visible, driftPhase }) {
      group.visible = visible > 0.02;
      mat.opacity = 0.55 * visible;
      for (let i = 0; i < count; i += 1) {
        const [sx, sy, sz] = seeds[i];
        matrix.setPosition(
          sx + Math.sin(driftPhase + i * 0.31) * 0.03,
          sy + driftPhase * 0.02 + (i % 5) * 0.004,
          sz,
        );
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}