import {
  BoxGeometry,
  CylinderGeometry,
  Color,
  Group,
  Mesh,
  TorusGeometry,
} from 'three';

import { createClayMaterial } from '../../../render/materials/clay-material';
import { createKnitMaterial } from '../../../render/materials/knit-material';
import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';
import {
  playerHandAlongOffset,
  playerHandGroupScale,
  playerHandWorldLength,
  PRIMITIVE_PLAYER_HAND_REACH,
  PRIMITIVE_PLAYER_HAND_WRIST_TIP,
} from '../player-hand-placement';
import { PLAYER_SLEEVE_LENGTH_SHARE } from './hand-sleeve-mesh';

export type HandsPoseParams = {
  closeness: number;
  meetX: number;
  meetY: number;
  unit: number;
  viewW: number;
  bobL: number;
  bobR: number;
  bobLiftL: number;
  bobLiftR: number;
  curl: number;
};

export type HandsSubject = {
  group: Group;
  pose: (params: HandsPoseParams) => void;
  pokeWave?: () => void;
  setTime?: (t: number) => void;
};

function makeHand(
  ctx: StageContext,
  clay: ReturnType<typeof createClayMaterial>['material'],
  knit: ReturnType<typeof createKnitMaterial>['material'],
  side: -1 | 1,
): Group {
  const { tracker } = ctx;
  const palm = new Mesh(tracker.track(new BoxGeometry(0.5, 0.14, 0.35)), clay);
  const thumb = new Mesh(tracker.track(new BoxGeometry(0.1, 0.22, 0.1)), clay);
  thumb.position.set(-0.22 * side, 0.02, 0.08);
  const fingers = new Group();
  for (let i = 0; i < 4; i += 1) {
    const finger = new Mesh(tracker.track(new BoxGeometry(0.09, 0.32, 0.09)), clay);
    finger.position.set((i - 1.5) * 0.12 * side, 0.22, 0);
    finger.rotation.x = 0.15;
    fingers.add(finger);
  }
  const sleeveLen = PRIMITIVE_PLAYER_HAND_WRIST_TIP * PLAYER_SLEEVE_LENGTH_SHARE;
  const wristRadius = PRIMITIVE_PLAYER_HAND_WRIST_TIP * 0.32;
  const cuffX = -PRIMITIVE_PLAYER_HAND_WRIST_TIP * 0.24 * side;
  const sleeve = new Mesh(
    tracker.track(
      new CylinderGeometry(wristRadius * 1.3, wristRadius * 1.7, sleeveLen, 48),
    ),
    knit,
  );
  sleeve.position.set(cuffX - (sleeveLen / 2) * side, 0, 0);
  sleeve.rotation.z = (Math.PI / 2) * side;
  const cuff = new Mesh(
    tracker.track(new TorusGeometry(wristRadius * 1.32, wristRadius * 0.32, 12, 32)),
    knit,
  );
  cuff.position.set(cuffX, 0, 0);
  cuff.rotation.x = Math.PI / 2;
  const hand = new Group();
  hand.userData.pickId = side < 0 ? 'hand-left' : 'hand-right';
  hand.add(palm, thumb, fingers, sleeve, cuff);
  return hand;
}

export function buildHandsSubject(ctx: StageContext, config: PlayerConfig): HandsSubject {
  const { palette, tracker } = ctx;
  const clayMat = createClayMaterial(palette);
  const knitYellow = createKnitMaterial(palette);
  const knitInk = createKnitMaterial(palette);
  knitInk.material.color.set(palette.ink);
  knitInk.material.sheenColor.set(palette.ink).lerp(new Color(palette.paper), 0.35);
  tracker.track(clayMat.material);
  tracker.track(knitYellow.material);
  tracker.track(knitInk.material);

  const left = makeHand(ctx, clayMat.material, knitYellow.material, -1);
  const right = makeHand(ctx, clayMat.material, knitInk.material, 1);
  const group = new Group();
  group.add(left, right);

  const deg = (d: number) => (d * Math.PI) / 180;

  return {
    group,
    pokeWave() {},
    pose({ closeness, meetX, meetY, unit, viewW, bobL, bobR, bobLiftL, bobLiftR, curl }) {
      const worldLen = playerHandWorldLength(config.hands.handLenShare, unit);
      const scale = playerHandGroupScale(worldLen, PRIMITIVE_PLAYER_HAND_WRIST_TIP);
      const wristReach = PRIMITIVE_PLAYER_HAND_REACH;
      const place = (
        hand: Group,
        side: -1 | 1,
        gap: number,
        angleDeg: number,
        bob: number,
        bobLift: number,
      ) => {
        const angle = side < 0 ? deg(angleDeg) : Math.PI - deg(angleDeg);
        const along = playerHandAlongOffset(
          viewW,
          gap,
          config.hands.tipEnd,
          closeness,
          wristReach,
          worldLen,
        );
        hand.position.set(
          meetX + Math.cos(angle) * -along + bob,
          meetY + Math.sin(angle) * -along + bobLift,
          0,
        );
        hand.rotation.z = angle - Math.PI / 2;
        hand.scale.set(side < 0 ? scale : -scale, scale, scale);
        const fingers = hand.children[2] as Group | undefined;
        if (fingers) fingers.rotation.x = curl * 0.4;
      };
      place(left, -1, config.hands.tipGap[0], config.hands.anglesDeg[0], bobL, bobLiftL);
      place(right, 1, config.hands.tipGap[1], config.hands.anglesDeg[1], bobR, bobLiftR);
    },
  };
}