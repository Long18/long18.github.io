import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';

export type PaperPoseParams = {
  rise: number;
};

export type PaperSubject = {
  group: Group;
  pose: (params: PaperPoseParams) => void;
};

export function buildPaperSubject(ctx: StageContext): PaperSubject {
  const { palette, tracker } = ctx;
  const mat = tracker.track(
    new MeshStandardMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0.92,
      roughness: 0.95,
    }),
  );
  const sheet = new Mesh(tracker.track(new PlaneGeometry(2.4, 3.2)), mat);
  sheet.position.set(0, -2.2, 0.6);

  const group = new Group();
  group.add(sheet);
  group.visible = false;

  return {
    group,
    pose({ rise }) {
      group.visible = rise > 0.01;
      sheet.position.y = -2.2 + rise * 2.6;
      mat.opacity = 0.92 * rise;
    },
  };
}