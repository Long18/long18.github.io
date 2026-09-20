import {
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';

export type EmbersPoseParams = {
  entry: number;
  fade: number;
  driftPhase: number;
};

export type EmbersSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: EmbersPoseParams) => void;
};

export function buildEmbersSubject(ctx: StageContext, config: StackConfig): EmbersSubject {
  const { palette, tracker } = ctx;
  const count = config.embers.count;
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.accent,
      transparent: true,
      opacity: 0.7,
    }),
  );
  const geo = tracker.track(new PlaneGeometry(0.02, 0.035));
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const matrix = new Matrix4();
  const seeds: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const x = (Math.random() - 0.5) * 4.6;
    const y = (Math.random() - 0.5) * 4;
    const z = (Math.random() - 0.5) * 5 - 1;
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
    pose({ entry, fade, driftPhase }) {
      group.visible = entry > 0.02;
      mat.opacity = 0.7 * entry * (1 - fade);
      const rise = driftPhase * 0.22;
      for (let i = 0; i < count; i += 1) {
        const [x, y0, z] = seeds[i];
        const y = y0 + rise + ((i * 0.37) % 1) * 0.15;
        matrix.setPosition(x, y, z);
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}