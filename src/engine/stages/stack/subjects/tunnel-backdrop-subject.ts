import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import { beatWindow } from '../../beat-window';
import type { StageContext } from '../../stage-context';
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

export function buildTunnelBackdropSubject(ctx: StageContext): TunnelBackdropSubject {
  const { palette, tracker } = ctx;
  const material = tracker.track(
    new MeshBasicMaterial({
      color: palette.inkRaised,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
  );
  const mesh = new Mesh(tracker.track(new PlaneGeometry(14, 8)), material);
  mesh.position.z = -8;

  const group = new Group();
  group.add(mesh);

  return {
    group,
    pose({ progress, dim, hold, flight }) {
      const dimAmt = beatWindow(progress, dim.from, dim.to) * 0.4;
      const level = Math.min(0.5 * (1 - dimAmt) + 0.4 * hold + 0.5 * flight, 1);
      material.opacity = 0.25 * level;
    },
  };
}