import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';

export type ShippedBackdropPose = {
  reveal: number;
};

export type ShippedBackdropSubject = {
  group: Group;
  pose: (params: ShippedBackdropPose) => void;
};

export function buildShippedBackdropSubject(ctx: StageContext): ShippedBackdropSubject {
  const { palette, tracker } = ctx;
  const curtain = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, roughness: 1 }),
  );
  const stage = tracker.track(
    new MeshStandardMaterial({ color: palette.paperSunk, roughness: 0.95 }),
  );
  const left = new Mesh(tracker.track(new PlaneGeometry(3.5, 5)), curtain);
  left.position.set(-2.4, 0, -5);
  const right = new Mesh(tracker.track(new PlaneGeometry(3.5, 5)), curtain);
  right.position.set(2.4, 0, -5);
  const floor = new Mesh(tracker.track(new PlaneGeometry(8, 3)), stage);
  floor.position.set(0, -1.6, -4.5);

  const group = new Group();
  group.add(left, right, floor);

  return {
    group,
    pose({ reveal }) {
      const lift = reveal * 0.15;
      group.position.y = lift - 0.1 * (1 - reveal);
    },
  };
}