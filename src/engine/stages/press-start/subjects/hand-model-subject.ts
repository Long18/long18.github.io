import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type Material,
  type Object3D,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { DisposalTracker } from '../../disposal-tracker';
import {
  buildHandSubject,
  poseHandGroup,
  type HandSubject,
} from './hand-subject';

export const HAND_MODEL_KIND = 'asset-hand';

function trackClonedMeshes(root: Object3D, tracker: DisposalTracker): void {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) mesh.geometry = tracker.track(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (mat) tracker.track(mat as Material);
    }
  });
}

function clayMaterial(
  ctx: StageContext,
  normalMap?: MeshStandardMaterial['normalMap'],
): MeshStandardMaterial {
  return ctx.tracker.track(
    new MeshStandardMaterial({
      color: ctx.palette.paper,
      roughness: 0.85,
      normalMap: normalMap ?? null,
    }),
  );
}

export async function buildHandModelSubject(ctx: StageContext): Promise<HandSubject> {
  if (!ctx.assets) return buildHandSubject(ctx);

  let model: Object3D;
  try {
    model = await ctx.assets.model('hand');
  } catch {
    return buildHandSubject(ctx);
  }

  trackClonedMeshes(model, ctx.tracker);

  const knit = ctx.tracker.track(
    new MeshStandardMaterial({ color: ctx.palette.accent, roughness: 0.95 }),
  );
  const glow = ctx.tracker.track(
    new MeshStandardMaterial({
      color: ctx.palette.paper,
      emissive: ctx.palette.paper,
      emissiveIntensity: 0.6,
    }),
  );

  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    const prior = mesh.material as MeshStandardMaterial;
    const normalMap = prior?.normalMap;
    mesh.material = clayMaterial(ctx, normalMap);
    mesh.frustumCulled = false;
  });

  model.scale.setScalar(0.42);
  model.rotation.set(-0.35, 0.15, -0.2);

  const sleeve = new Mesh(
    ctx.tracker.track(new CylinderGeometry(0.14, 0.18, 1.6, 12)),
    knit,
  );
  sleeve.position.set(0, -0.55, 0);
  sleeve.frustumCulled = false;

  const spark = new Mesh(ctx.tracker.track(new SphereGeometry(0.05, 12, 8)), glow);
  spark.position.set(0.12, 0.42, 0.04);

  const actor = new Group();
  actor.add(model, sleeve);

  const group = new Group();
  group.name = 'hand';
  group.userData.pickId = 'hand';
  group.userData.handKind = HAND_MODEL_KIND;
  group.add(actor, spark);
  group.position.y = -2.2;

  return {
    group,
    pose(params) {
      poseHandGroup(group, spark, params);
    },
  };
}