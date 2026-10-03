import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  type BufferGeometry,
} from 'three';

import { createInkOutline } from '../../../render/materials/ink-outline';
import type { StageContext } from '../../stage-context';
import { fitAssembly } from '../fit-assembly';
import type { StackConfig } from '../stack-config';

export type WorkshopSubject = {
  group: Group;
  pickTarget: Group;
  pose: () => void;
};

function clayMesh(ctx: StageContext, geometry: BufferGeometry): Mesh {
  const material = ctx.tracker.track(
    new MeshStandardMaterial({
      color: new Color(ctx.palette.paper),
      roughness: 0.65,
      metalness: 0.05,
    }),
  );
  const mesh = new Mesh(ctx.tracker.track(geometry), material);
  mesh.frustumCulled = false;
  const outline = createInkOutline(mesh, 0.04, ctx.palette);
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
  forge.userData.pickId = 'workshop-forge';

  const fitted = fitAssembly(forge);
  fitted.group.scale.setScalar(config.workshop.scale);
  fitted.group.position.y = config.workshop.offsetY;

  return {
    group: fitted.group,
    pickTarget: forge,
    pose() {},
  };
}