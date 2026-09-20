import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';

export type WorkshopPoseParams = {
  wideShiftX: number;
  unit: number;
};

export type WorkshopSubject = {
  group: Group;
  pose: (params: WorkshopPoseParams) => void;
};

export function buildWorkshopSubject(ctx: StageContext, config: StackConfig): WorkshopSubject {
  const { palette, tracker } = ctx;
  const grass = tracker.track(new MeshStandardMaterial({ color: palette.accent, roughness: 0.9 }));
  const wall = tracker.track(new MeshStandardMaterial({ color: palette.inkRaised, roughness: 0.75 }));
  const roof = tracker.track(new MeshStandardMaterial({ color: palette.accentStrong, roughness: 0.65 }));

  const tile = new Mesh(tracker.track(new CylinderGeometry(0.35, 0.38, 0.08, 6)), grass);
  const body = new Mesh(tracker.track(new BoxGeometry(0.28, 0.22, 0.24)), wall);
  body.position.y = 0.18;
  const roofMesh = new Mesh(tracker.track(new BoxGeometry(0.34, 0.08, 0.3)), roof);
  roofMesh.position.y = 0.36;
  const chimney = new Mesh(tracker.track(new BoxGeometry(0.06, 0.14, 0.06)), wall);
  chimney.position.set(0.1, 0.44, 0.05);

  const forge = new Group();
  forge.add(tile, body, roofMesh, chimney);
  forge.scale.setScalar(config.workshop.scale);
  forge.position.y = config.workshop.offsetY;

  const group = new Group();
  group.add(forge);

  return {
    group,
    pose({ wideShiftX, unit }) {
      group.position.set(wideShiftX * unit, 0, 0);
    },
  };
}