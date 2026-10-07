import {
  Color,
  Group,
  Mesh,
  Object3D,
  Vector3,
  type MeshStandardMaterial,
} from 'three';

import { cloneModelScene } from '../../../assets/model-loader';
import { createClayMaterial } from '../../../render/materials/clay-material';
import { createKnitMaterial } from '../../../render/materials/knit-material';
import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';
import type { HandsSubject } from './hands-subject';
import { buildHandCurlRig, pivotHandAtMiddleKnuckle } from './hand-curl-rig';
import {
  playerHandAlongOffset,
  playerHandGroupScale,
  playerHandWorldLength,
} from '../player-hand-placement';
import { attachKnitSleeve, PLAYER_SLEEVE_LENGTH_SHARE } from './hand-sleeve-mesh';
import { trackSceneDisposables } from '../../track-scene-disposables';

type BuiltHand = {
  group: Group;
  rig: ReturnType<typeof buildHandCurlRig>;
  reach: number;
  roller: Group;
};

function applySkin(root: Object3D, skin: MeshStandardMaterial): void {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    const prior = mesh.material as MeshStandardMaterial;
    if (!skin.normalMap) skin.normalMap = prior?.normalMap ?? null;
    mesh.material = skin;
    mesh.frustumCulled = false;
  });
}

function buildModelHand(
  ctx: StageContext,
  master: Object3D,
  skin: MeshStandardMaterial,
  knit: MeshStandardMaterial,
  rollY: number,
): BuiltHand {
  const model = cloneModelScene(master);
  trackSceneDisposables(ctx, model);
  applySkin(model, skin);
  const rig = buildHandCurlRig(model, 'player');

  const wristBone = model.getObjectByName('Wrist_R');
  if (wristBone && rig) {
    const wrist = wristBone.getWorldPosition(new Vector3());
    // Port measures the sleeve axis on the rest pose; after the curl bends the index tip sits in the palm.
    attachKnitSleeve(model, knit, ctx.tracker, wrist, rig.along, rig.layoutScaleLength, PLAYER_SLEEVE_LENGTH_SHARE);
  }

  const orient = pivotHandAtMiddleKnuckle(model, rig ?? undefined);
  const roller = new Group();
  roller.rotation.y = rollY;
  roller.add(orient);

  const hand = new Group();
  hand.userData.pickId = rollY > 0 ? 'hand-left' : 'hand-right';
  hand.add(roller);

  const reach = rig?.wristReach ?? 0.5;
  return { group: hand, rig, reach, roller };
}

export async function buildHandsModelSubject(
  ctx: StageContext,
  config: PlayerConfig,
): Promise<HandsSubject> {
  if (!ctx.assets) throw new Error('assets required');
  const master = await ctx.assets.model('hand');
  trackSceneDisposables(ctx, master);

  const clay = createClayMaterial(ctx.palette);
  ctx.tracker.track(clay.material);
  const knitYellow = createKnitMaterial(ctx.palette);
  ctx.tracker.track(knitYellow.material);
  // Port: the second hand is knit in the ink colour; both sleeves are the yellow knit.
  const knitInk = createKnitMaterial(ctx.palette);
  knitInk.material.color.set(ctx.palette.ink);
  knitInk.material.sheenColor
    .set(ctx.palette.ink)
    .lerp(new Color(ctx.palette.paper), 0.35);
  ctx.tracker.track(knitInk.material);

  const left = buildModelHand(ctx, master, clay.material, knitYellow.material, 0.55);
  const right = buildModelHand(ctx, master, knitInk.material, knitYellow.material, -0.45);

  const group = new Group();
  group.add(left.group, right.group);

  let curl = 0.2;
  let time = 0;

  const deg = (d: number) => (d * Math.PI) / 180;

  return {
    group,
    pokeWave() {},
    pose({
      closeness,
      meetX,
      meetY,
      unit,
      viewW,
      bobL,
      bobR,
      bobLiftL,
      bobLiftR,
      curl: curlAmt,
    }) {
      curl = curlAmt;
      const worldLen = playerHandWorldLength(config.hands.handLenShare, unit);
      const place = (
        built: BuiltHand,
        side: -1 | 1,
        gap: number,
        angleDeg: number,
        bob: number,
        bobLift: number,
        phase: number,
      ) => {
        const angle = side < 0 ? deg(angleDeg) : Math.PI - deg(angleDeg);
        const along = playerHandAlongOffset(
          viewW,
          gap,
          config.hands.tipEnd,
          closeness,
          built.reach,
          worldLen,
        );
        const nativeLen =
          built.rig?.layoutScaleLength ?? built.rig?.handLength ?? 0.12;
        const scale = playerHandGroupScale(worldLen, nativeLen);
        // Port: the bob runs along the aim ray, the lift is vertical.
        built.group.position.set(
          meetX + Math.cos(angle) * (bob - along),
          meetY + Math.sin(angle) * (bob - along) + bobLift,
          0,
        );
        built.group.rotation.z = angle - Math.PI / 2;
        built.group.scale.set(side < 0 ? scale : -scale, scale, scale);
        built.rig?.pose(curl, time + phase);
      };
      place(left, -1, config.hands.tipGap[0], config.hands.anglesDeg[0], bobL, bobLiftL, 0);
      place(right, 1, config.hands.tipGap[1], config.hands.anglesDeg[1], bobR, bobLiftR, 1.3);
    },
    setTime(t: number) {
      time = t;
    },
  };
}