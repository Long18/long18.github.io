import {
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';

export type BackdropPoseParams = {
  sceneReveal: number;
  frostOpacity: number;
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
  const frost = tracker.track(
    new MeshStandardMaterial({
      color: palette.paperSunk,
      transparent: true,
      opacity: 0.55,
      roughness: 0.9,
    }),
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

  const frostPlane = new Mesh(tracker.track(new PlaneGeometry(6, 6)), frost);
  frostPlane.position.z = 0.2;

  const paperPlane = new Mesh(tracker.track(new PlaneGeometry(6, 6)), paper);
  paperPlane.position.z = 0.35;

  const group = new Group();
  group.add(floor, frostPlane, paperPlane);

  return {
    group,
    pose({ sceneReveal, frostOpacity, paperFill }) {
      group.position.y = -0.6 * (1 - sceneReveal);
      frost.opacity = frostOpacity * 0.55;
      paper.opacity = paperFill;
    },
  };
}