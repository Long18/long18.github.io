import { Vector3, type Scene } from 'three';

import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { easeToward, fingertipWorldFromNdc } from './hand-pointer';
import {
  getPressStartConfig,
  pressStartCamera,
  type PressStartConfig,
} from './press-start-config';
import { clearPressStartFrontRegistry, mountPressStartHandFront, registerPressStartHand } from './press-start-front';
import { applyPressStartScrub } from './press-start-scrub';
import { buildBackdropSubject, type BackdropSubject } from './subjects/backdrop-subject';
import {
  buildFrostParticlesSubject,
  type FrostParticlesSubject,
} from './subjects/frost-particles-subject';
import { buildHandModelSubject } from './subjects/hand-model-subject';
import { buildHandSubject, type HandSubject } from './subjects/hand-subject';

const VIEW_DISTANCE = 6;

export type PressStartStageView = StageView<StageContext> & {
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
  pointer: (x: number, y: number) => void;
  mountFront: (frontScene: Scene) => void;
  holdLook: (p: number) => void;
  readonly look: number;
};

export function createPressStartView(): PressStartStageView {
  let ctx: StageContext | undefined;
  let cfg: PressStartConfig;
  let hand: HandSubject;
  let backdrop: BackdropSubject;
  let particles: FrostParticlesSubject;
  let scrubT = 0;
  let ambient = 0;
  let pokeGlow = 0;
  let pointerNx = 0;
  let pointerNy = 0;
  let pointerSeen = false;
  let lookAmount = 0;
  const fingertipCurrent = new Vector3();
  let fingertipPlaced = false;

  const repose = (): void => {
    if (!hand || !backdrop || !particles) return;
    const follow = fingertipPlaced ? fingertipCurrent : undefined;
    applyPressStartScrub(
      scrubT,
      cfg,
      hand,
      backdrop,
      particles,
      0,
      pokeGlow,
      follow,
    );
  };

  return {
    pickables() {
      return hand ? [hand.group] : [];
    },
    poke(id) {
      if (id === 'hand') pokeGlow = 1;
    },
    holdLook(p) {
      lookAmount = p;
    },
    pointer(x, y) {
      pointerNx = x;
      pointerNy = y;
      pointerSeen = true;
    },
    mountFront(frontScene) {
      if (!ctx || !hand) return;
      mountPressStartHandFront(frontScene, ctx.root);
    },
    get look() {
      return lookAmount;
    },
    camera: pressStartCamera,
    async build(context, signal) {
      ctx = context;
      cfg = getPressStartConfig(context.tier);
      fingertipPlaced = false;
      fingertipCurrent.set(0, 0, 0);
      if (context.assets) {
        try {
          hand = await buildHandModelSubject(context);
        } catch (error) {
          if (signal.aborted) throw error;
          hand = buildHandSubject(context);
        }
      } else {
        hand = buildHandSubject(context);
      }
      backdrop = buildBackdropSubject(context);
      particles = buildFrostParticlesSubject(context, cfg.particles.count);
      context.root.add(backdrop.group, particles.group, hand.group);
      registerPressStartHand(hand.group);
    },
    enter() {
      scrubT = 0;
      fingertipPlaced = false;
      repose();
    },
    scrub(t) {
      scrubT = t;
      repose();
    },
    update(dt, _speed = 0) {
      void _speed;
      if (!ctx || !hand) return;
      if (pokeGlow > 0) pokeGlow = Math.max(0, pokeGlow - dt / 0.35);

      if (!ctx.reducedMotion) {
        ambient += dt;
      }
      const sway = ctx.reducedMotion ? 0 : Math.sin(ambient * 1.2) * 0.5;
      let follow: Vector3 | undefined;
      if (!ctx.reducedMotion) {
        const goal = fingertipWorldFromNdc(
          ctx.camera,
          VIEW_DISTANCE,
          pointerNx,
          pointerNy,
          pointerSeen,
        );
        easeToward(
          fingertipCurrent,
          goal,
          cfg.hand.easePerFrame,
          dt,
          !fingertipPlaced,
        );
        fingertipPlaced = dt > 0;
        if (scrubT >= cfg.beats.ready.from) follow = fingertipCurrent;
      }
      applyPressStartScrub(
        scrubT,
        cfg,
        hand,
        backdrop,
        particles,
        sway,
        pokeGlow,
        follow,
      );
    },
    teardown() {
      clearPressStartFrontRegistry();
      ctx = undefined;
    },
  };
}