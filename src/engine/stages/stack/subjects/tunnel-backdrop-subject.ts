import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3, type Texture } from 'three';

import { beatWindow } from '../../beat-window';
import type { StageContext } from '../../stage-context';
import { poseStackTunnelBackdrop } from '../stack-tunnel-backdrop-layout';

export type TunnelBackdropPoseParams = {
  progress: number;
  dim: { from: number; to: number };
  hold: number;
  flight: number;
};

export type TunnelBackdropSubject = {
  group: Group;
  pose: (params: TunnelBackdropPoseParams) => void;
};

const groupScale = new Vector3();
const groupQuat = new Quaternion();

export function buildTunnelBackdropSubject(ctx: StageContext): TunnelBackdropSubject {
  const { palette, tracker } = ctx;
  const material = tracker.track(
    new MeshBasicMaterial({
      color: palette.inkRaised,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      fog: false,
    }),
  );
  const mesh = new Mesh(tracker.track(new PlaneGeometry(1, 1)), material);
  mesh.renderOrder = -1_000_000;
  mesh.frustumCulled = false;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    pose({ progress, dim, hold, flight }) {
      cameraPose(ctx, group, mesh, 16 / 9);
      const dimAmt = beatWindow(progress, dim.from, dim.to) * 0.4;
      const level = Math.min(0.5 * (1 - dimAmt) + 0.4 * hold + 0.5 * flight, 1);
      material.opacity = 0.25 * level;
    },
  };
}

function cameraPose(
  ctx: StageContext,
  group: Group,
  mesh: Mesh,
  artAspect: number,
): void {
  const { camera } = ctx;
  camera.updateMatrixWorld();
  camera.matrixWorld.decompose(group.position, groupQuat, groupScale);
  group.quaternion.copy(groupQuat);
  poseStackTunnelBackdrop({
    camera,
    mesh,
    artAspect,
    subjectFrameDistance: ctx.subjectFrameDistance.value,
  });
}

export function poseTunnelBackdropTexture(
  ctx: StageContext,
  group: Group,
  mesh: Mesh,
  map: Texture,
  params: TunnelBackdropPoseParams,
  material: MeshBasicMaterial,
): void {
  const image = map.image as { width?: number; height?: number } | undefined;
  const artAspect =
    image?.width && image?.height ? image.width / image.height : 16 / 9;
  cameraPose(ctx, group, mesh, artAspect);
  const dimAmt = beatWindow(params.progress, params.dim.from, params.dim.to) * 0.4;
  const level = Math.min(
    0.5 * (1 - dimAmt) + 0.4 * params.hold + 0.5 * params.flight,
    1,
  );
  material.opacity = 0.5 * level;
}