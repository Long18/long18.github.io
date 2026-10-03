import {
  Bone,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SphereGeometry,
  Vector3,
  type Material,
} from 'three';

import { assetModelUrl } from '../../../assets/asset-urls';
import type { StageContext } from '../../stage-context';
import type { DisposalTracker } from '../../disposal-tracker';
import { buildHandCurlRig } from '../../player/subjects/hand-curl-rig';
import { attachKnitSleeve, GATE_SLEEVE_LENGTH_SHARE } from '../../player/subjects/hand-sleeve-mesh';
import {
  buildHandSubject,
  poseHandGroup,
  type HandSubject,
} from './hand-subject';

export const HAND_MODEL_KIND = 'asset-hand';

const tmpTip = new Vector3();
const tmpWrist = new Vector3();
const tmpAcross = new Vector3();
const tmpBack = new Vector3();
const tmpSide = new Vector3();
const basis = new Matrix4();
const basisQuat = new Quaternion();
const tiltZ = new Quaternion();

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

function worldPos(root: Object3D, name: string, out: Vector3): void {
  const bone = root.getObjectByName(name) as Bone | null;
  if (!bone) {
    out.set(0, 0, 0);
    return;
  }
  bone.getWorldPosition(out);
}

function orientModelToFingertip(model: Object3D): Group {
  model.updateMatrixWorld(true);
  worldPos(model, 'Index_Tip_R', tmpTip);
  worldPos(model, 'Wrist_R', tmpWrist);
  worldPos(model, 'Index_Metacarpal_R', tmpAcross);
  const little = new Vector3();
  worldPos(model, 'Little_Metacarpal_R', little);

  const along = tmpTip.clone().sub(tmpWrist).normalize();
  tmpAcross.sub(little).normalize();
  tmpBack.crossVectors(tmpAcross, along).normalize();
  tmpSide.crossVectors(along, tmpBack).normalize();
  basis.makeBasis(tmpSide, along, tmpBack).transpose();
  basisQuat.setFromRotationMatrix(basis);
  tiltZ.setFromAxisAngle(new Vector3(0, 0, 1), 0.12);
  basisQuat.premultiply(tiltZ);

  const orient = new Group();
  orient.quaternion.copy(basisQuat);
  orient.add(model);
  orient.updateMatrixWorld(true);
  worldPos(model, 'Index_Tip_R', tmpTip);
  const localTip = orient.worldToLocal(tmpTip.clone());
  model.position.sub(localTip);
  return orient;
}

export async function buildHandModelSubject(ctx: StageContext): Promise<HandSubject> {
  if (!ctx.assets) return buildHandSubject(ctx);

  let model: Object3D;
  try {
    model = await ctx.assets.model('hand');
  } catch (error) {
    if (!import.meta.env.PROD) {
      console.warn(`hand model failed: ${assetModelUrl('hand')}`, error);
    }
    return buildHandSubject(ctx);
  }

  trackClonedMeshes(model, ctx.tracker);

  const knit = ctx.tracker.track(
    new MeshStandardMaterial({ color: ctx.palette.accent, roughness: 0.95 }),
  );
  const glowMat = ctx.tracker.track(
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
    mesh.material = clayMaterial(ctx, prior?.normalMap);
    mesh.frustumCulled = false;
  });

  const rig = buildHandCurlRig(model, 'gate');
  if (!rig) return buildHandSubject(ctx);

  rig.pose(0, 0);

  model.updateMatrixWorld(true);
  worldPos(model, 'Wrist_R', tmpWrist);
  worldPos(model, 'Index_Tip_R', tmpTip);
  const along = tmpTip.clone().sub(tmpWrist).normalize();
  attachKnitSleeve(model, knit, ctx.tracker, tmpWrist.clone(), along, rig.handLength, GATE_SLEEVE_LENGTH_SHARE);

  const orient = orientModelToFingertip(model);

  const spark = new Mesh(
    ctx.tracker.track(new SphereGeometry(rig.handLength * 0.032, 24, 12)),
    glowMat,
  );
  spark.position.set(0, 0, 0);
  spark.frustumCulled = false;

  const group = new Group();
  group.name = 'hand';
  group.userData.pickId = 'hand';
  group.userData.handKind = HAND_MODEL_KIND;
  group.add(orient, spark);

  return {
    group,
    wristToTipLength: rig.handLength,
    pose(params) {
      poseHandGroup(group, spark, params);
    },
  };
}