import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import { poseShippedBackdropPlane } from '../shipped-backdrop-layout';
import type { StageContext } from '../../stage-context';

export type ShippedBackdropPose = {
  reveal: number;
};

export type ShippedBackdropSubject = {
  group: Group;
  pose: (params: ShippedBackdropPose) => void;
};

export function buildShippedBackdropSubject(ctx: StageContext): ShippedBackdropSubject {
  const { palette, tracker, camera } = ctx;
  const geo = tracker.track(new PlaneGeometry(1, 1));
  const mat = tracker.track(
    new MeshBasicMaterial({ color: palette.paperSunk, transparent: true, depthWrite: false }),
  );
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1_000_000;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    pose({ reveal: r }) {
      poseShippedBackdropPlane({ camera, group, mesh, artAspect: 16 / 9, reveal: r });
    },
  };
}