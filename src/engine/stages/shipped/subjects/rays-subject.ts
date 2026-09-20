import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';

export type RaysPoseParams = {
  strength: number;
};

export type RaysSubject = {
  group: Group;
  pose: (params: RaysPoseParams) => void;
};

export function buildRaysSubject(ctx: StageContext): RaysSubject {
  const { palette, tracker } = ctx;
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.accentSoft,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const fan: Mesh[] = [];
  const group = new Group();
  for (let i = 0; i < 5; i += 1) {
    const mesh = new Mesh(tracker.track(new PlaneGeometry(0.15, 3.2)), mat.clone());
    tracker.track(mesh.material as MeshBasicMaterial);
    mesh.position.set(-0.8 + i * 0.4, 1.4, -3);
    mesh.rotation.z = (-0.12 + i * 0.06) * Math.PI;
    fan.push(mesh);
    group.add(mesh);
  }

  return {
    group,
    pose({ strength }) {
      for (let i = 0; i < fan.length; i += 1) {
        const material = fan[i].material as MeshBasicMaterial;
        material.opacity = strength * (0.7 + 0.06 * i);
      }
    },
  };
}