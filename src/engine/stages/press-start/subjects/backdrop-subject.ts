import {
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';

export type BackdropPoseParams = {
  sceneReveal: number;
  paperFill: number;
};

export type BackdropSubject = {
  group: Group;
  pose: (params: BackdropPoseParams) => void;
};

export function buildBackdropSubject(ctx: StageContext): BackdropSubject {
  const { palette, tracker } = ctx;
  const dark = tracker.track(
    new MeshStandardMaterial({ color: palette.ink, roughness: 1 }),
  );
  const paper = tracker.track(
    new MeshStandardMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0,
      roughness: 0.95,
    }),
  );

  const floor = new Mesh(tracker.track(new PlaneGeometry(8, 8)), dark);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.8;

  const paperPlane = new Mesh(tracker.track(new PlaneGeometry(6, 6)), paper);
  paperPlane.position.z = 0.35;

  const group = new Group();
  group.add(floor, paperPlane);

  return {
    group,
    pose({ sceneReveal, paperFill }) {
      group.position.y = -0.6 * (1 - sceneReveal);
      paper.opacity = paperFill;
    },
  };
}