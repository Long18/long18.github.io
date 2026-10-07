import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type KnightPoseParams = {
  meetX: number;
  /** Already dropped by Port's `0.02 × frame.h` below the meeting point. */
  meetY: number;
  grown: number;
  turnY: number;
  /** Hop height as a share of the fitted radius (Port `0.15 × fitted.unit`). */
  hopY: number;
  unit: number;
  tileWobble: number;
};

export type KnightSubject = {
  group: Group;
  pose: (params: KnightPoseParams) => void;
  tick?: (dt: number, speed: number) => void;
  cheer?: () => void;
  setProgress?: (p: number) => void;
  dispose?: () => void;
};

export function buildKnightSubject(ctx: StageContext, config: PlayerConfig): KnightSubject {
  const { palette, tracker } = ctx;
  const grass = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, roughness: 0.9 }),
  );
  const metal = tracker.track(
    new MeshStandardMaterial({ color: palette.inkRaised, metalness: 0.3, roughness: 0.6 }),
  );
  const body = tracker.track(
    new MeshStandardMaterial({ color: palette.ink, roughness: 0.75 }),
  );

  const tile = new Mesh(tracker.track(new CylinderGeometry(0.35, 0.38, 0.08, 6)), grass);
  const torso = new Mesh(tracker.track(new BoxGeometry(0.22, 0.28, 0.16)), body);
  torso.position.y = 0.22;
  const head = new Mesh(tracker.track(new BoxGeometry(0.16, 0.16, 0.16)), metal);
  head.position.y = 0.48;
  const crest = new Mesh(tracker.track(new BoxGeometry(0.04, 0.12, 0.02)), metal);
  crest.position.set(0, 0.58, 0);

  const actor = new Group();
  actor.add(tile, torso, head, crest);

  const group = new Group();
  group.name = 'knight';
  group.userData.pickId = 'knight';
  group.add(actor);
  group.visible = false;

  return {
    group,
    pose({ meetX, meetY, grown, turnY, hopY, unit, tileWobble }) {
      const scale = Math.max(grown, 0.001) * config.knight.sizeShare * unit;
      group.visible = grown > 0.001;
      group.position.set(meetX, meetY, 0);
      group.scale.setScalar(scale);
      actor.rotation.y = turnY;
      tile.rotation.y = tileWobble;
      actor.position.y = hopY;
    },
  };
}