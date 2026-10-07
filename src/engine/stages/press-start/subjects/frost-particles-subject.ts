import {
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';

export type FrostParticlesPoseParams = {
  visible: number;
  melt: number;
};

export type FrostParticlesSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: FrostParticlesPoseParams) => void;
};

export function buildFrostParticlesSubject(
  ctx: StageContext,
  count: number,
): FrostParticlesSubject {
  const { palette, tracker } = ctx;
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0.35,
    }),
  );
  const geo = tracker.track(new PlaneGeometry(0.04, 0.04));
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const matrix = new Matrix4();
  const spread = 2.4;
  for (let i = 0; i < count; i += 1) {
    const x = (Math.random() - 0.5) * spread;
    const y = (Math.random() - 0.5) * spread + 0.2;
    const z = (Math.random() - 0.5) * 0.4;
    matrix.setPosition(x, y, z);
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    instanceCount: count,
    pose({ visible, melt }) {
      group.visible = visible > 0.02;
      const a = Math.max(0, visible * (1 - melt));
      mat.opacity = 0.35 * a;
    },
  };
}