import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  type BufferGeometry,
} from 'three';

import { createClayMaterial } from '../../../render/materials/clay-material';
import { createInkOutline } from '../../../render/materials/ink-outline';
import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';

export type WorkshopPoseParams = {
  wideShiftX: number;
  unit: number;
};

export type WorkshopSubject = {
  group: Group;
  pickTarget: Group;
  pose: (params: WorkshopPoseParams) => void;
};

function clayMesh(ctx: StageContext, geometry: BufferGeometry): Mesh {
  const clay = createClayMaterial(ctx.palette);
  const mesh = new Mesh(ctx.tracker.track(geometry), ctx.tracker.track(clay.material));
  const outline = createInkOutline(mesh, 0.04, ctx.palette);
  ctx.tracker.track({ dispose: () => clay.dispose() });
  ctx.tracker.track(outline);
  return mesh;
}

export function buildWorkshopSubject(ctx: StageContext, config: StackConfig): WorkshopSubject {
  const tile = clayMesh(ctx, ctx.tracker.track(new CylinderGeometry(0.35, 0.38, 0.08, 6)));
  const body = clayMesh(ctx, ctx.tracker.track(new BoxGeometry(0.28, 0.22, 0.24)));
  body.position.y = 0.18;
  const roofMesh = clayMesh(ctx, ctx.tracker.track(new BoxGeometry(0.34, 0.08, 0.3)));
  roofMesh.position.y = 0.36;
  const chimney = clayMesh(ctx, ctx.tracker.track(new BoxGeometry(0.06, 0.14, 0.06)));
  chimney.position.set(0.1, 0.44, 0.05);

  const forge = new Group();
  forge.add(tile, body, roofMesh, chimney);
  forge.scale.setScalar(config.workshop.scale);
  forge.position.y = config.workshop.offsetY;
  forge.userData.pickId = 'workshop-forge';

  const group = new Group();
  group.add(forge);

  return {
    group,
    pickTarget: forge,
    pose({ wideShiftX, unit }) {
      group.position.set(wideShiftX * unit, 0, 0);
    },
  };
}