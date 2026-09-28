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
import { buildHandCurlRig } from './hand-curl-rig';
import { attachKnitSleeve } from './hand-sleeve-mesh';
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
    skin.normalMap = prior?.normalMap ?? skin.normalMap;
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
  const rig = buildHandCurlRig(model);

  const wristBone = model.getObjectByName('Wrist_R');
  const wrist = new Vector3();
  const along = new Vector3(0, 1, 0);
  if (wristBone) {
    wristBone.getWorldPosition(wrist);
    const indexTip = model.getObjectByName('Index_Tip_R');
    if (indexTip) {
      const tip = new Vector3();
      indexTip.getWorldPosition(tip);
      along.copy(tip).sub(wrist).normalize();
    }
    const handSize = rig?.handLength ?? 0.12;
    attachKnitSleeve(model, knit, ctx.tracker, wrist, along, handSize);
  }

  const roller = new Group();
  roller.rotation.y = rollY;
  roller.add(model);

  const hand = new Group();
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
  const knitInk = createKnitMaterial(ctx.palette);
  knitInk.material.color.set(ctx.palette.ink);
  knitInk.material.sheenColor
    .set(ctx.palette.ink)
    .lerp(new Color(ctx.palette.paper), 0.35);
  ctx.tracker.track(knitInk.material);

  const left = buildModelHand(ctx, master, clay.material, knitYellow.material, 0.55);
  const right = buildModelHand(ctx, master, clay.material, knitInk.material, -0.45);

  const group = new Group();
  group.add(left.group, right.group);

  let curl = 0.2;
  let time = 0;

  const deg = (d: number) => (d * Math.PI) / 180;

  return {
    group,
    pokeWave() {},
    pose({ closeness, meetX, meetY, unit, bobL, bobR, curl: curlAmt }) {
      curl = curlAmt;
      const len = config.hands.handLenShare * unit;
      const lerpTip = (gap: number) => gap + (config.hands.tipEnd - gap) * closeness;
      const place = (
        built: BuiltHand,
        side: -1 | 1,
        gap: number,
        angleDeg: number,
        bob: number,
        phase: number,
      ) => {
        const angle = side < 0 ? deg(angleDeg) : Math.PI - deg(angleDeg);
        const tip = lerpTip(gap) * unit;
        const scale = len / Math.max(built.rig?.handLength ?? 0.12, 0.001);
        built.group.position.set(
          meetX + Math.cos(angle) * -(tip + len * built.reach) + bob,
          meetY + Math.sin(angle) * -(tip + len * built.reach) * 0.2,
          0,
        );
        built.group.rotation.z = angle - Math.PI / 2;
        built.group.scale.set(side < 0 ? scale : -scale, scale, scale);
        built.rig?.pose(curl, time + phase);
      };
      place(left, -1, config.hands.tipGap[0], config.hands.anglesDeg[0], bobL, 0);
      place(right, 1, config.hands.tipGap[1], config.hands.anglesDeg[1], bobR, 1.3);
    },
    setTime(t: number) {
      time = t;
    },
  };
}