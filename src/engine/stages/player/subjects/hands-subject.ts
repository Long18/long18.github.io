import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type HandsPoseParams = {
  closeness: number;
  meetX: number;
  meetY: number;
  unit: number;
  bobL: number;
  bobR: number;
  curl: number;
};

export type HandsSubject = {
  group: Group;
  pose: (params: HandsPoseParams) => void;
};

function makeHand(
  ctx: StageContext,
  clay: MeshStandardMaterial,
  knit: MeshStandardMaterial,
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
  const sleeve = new Mesh(
    tracker.track(new CylinderGeometry(0.16, 0.22, 1.4, 10)),
    knit,
  );
  sleeve.position.set(-0.55 * side, 0, 0);
  sleeve.rotation.z = (Math.PI / 2) * side;
  const hand = new Group();
  hand.add(palm, thumb, fingers, sleeve);
  return hand;
}

export function buildHandsSubject(ctx: StageContext, config: PlayerConfig): HandsSubject {
  const { palette, tracker } = ctx;
  const clay = tracker.track(
    new MeshStandardMaterial({ color: palette.paper, roughness: 0.85 }),
  );
  const knitYellow = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, roughness: 0.95 }),
  );
  const knitInk = tracker.track(
    new MeshStandardMaterial({ color: palette.ink, roughness: 0.95 }),
  );

  const left = makeHand(ctx, clay, knitYellow, -1);
  const right = makeHand(ctx, clay, knitInk, 1);
  const group = new Group();
  group.add(left, right);

  const deg = (d: number) => (d * Math.PI) / 180;

  return {
    group,
    pose({ closeness, meetX, meetY, unit, bobL, bobR, curl }) {
      const len = config.hands.handLenShare * unit;
      const lerpTip = (gap: number) =>
        gap + (config.hands.tipEnd - gap) * closeness;
      const place = (hand: Group, side: -1 | 1, gap: number, angleDeg: number, bob: number) => {
        const angle = side < 0 ? deg(angleDeg) : Math.PI - deg(angleDeg);
        const tip = lerpTip(gap) * unit;
        hand.position.set(
          meetX + Math.cos(angle) * -(tip + len * 0.5) + bob,
          meetY + Math.sin(angle) * -(tip + len * 0.5) * 0.2,
          0,
        );
        hand.rotation.z = angle - Math.PI / 2;
        hand.scale.set(side < 0 ? len : -len, len, len);
        const fingers = hand.children[2] as Group | undefined;
        if (fingers) fingers.rotation.x = curl * 0.4;
      };
      place(left, -1, config.hands.tipGap[0], config.hands.anglesDeg[0], bobL);
      place(right, 1, config.hands.tipGap[1], config.hands.anglesDeg[1], bobR);
    },
  };
}