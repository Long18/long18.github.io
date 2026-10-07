import { Vector3, type Scene } from 'three';

import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { handVisibleHeight } from './hand-placement';
import { easeToward, fingertipWorldFromNdc } from './hand-pointer';
import {
  getPressStartConfig,
  pressStartCamera,
  type PressStartConfig,
} from './press-start-config';
import {
  clearPressStartFrontRegistry,
  mountPressStartHandFront,
  pressStartDemoArmed,
  registerPressStartHand,
} from './press-start-front';
import { applyPressStartScrub } from './press-start-scrub';
import { buildBackdropSubject, type BackdropSubject } from './subjects/backdrop-subject';
import {
  buildFrostParticlesSubject,
  type FrostParticlesSubject,
} from './subjects/frost-particles-subject';
import { buildHandModelSubject } from './subjects/hand-model-subject';
import { buildHandSubject, type HandSubject } from './subjects/hand-subject';

const fingertipGoal = new Vector3();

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
  let handRiseT = 0;
  const fingertipCurrent = new Vector3();
  let fingertipPlaced = false;
  let front: Scene | undefined;

  const visibleHeight = (): number => {
    if (!ctx) return 4;
    return handVisibleHeight(ctx.subjectFrameDistance.value, ctx.camera.fov, ctx.camera.aspect);
  };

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
      visibleHeight(),
      handRiseT,
    );
  };

  return {
    subject() {
      return hand.group;
    },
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
      pointerNy = -y; // attachPointer is y-up; the fingertip and demo ring are y-down
      pointerSeen = true;
    },
    mountFront(frontScene) {
      front = frontScene; // the hand stays behind the loading frost until the gate arms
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
      handRiseT = context.reducedMotion ? 1 : 0;
      applyPressStartScrub(
        context.reducedMotion ? 0.35 : 0,
        cfg,
        hand,
        backdrop,
        particles,
        0,
        0,
        undefined,
        handVisibleHeight(context.subjectFrameDistance.value, context.camera.fov, context.camera.aspect),
        handRiseT,
      );
    },
    enter() {
      scrubT = 0;
      fingertipPlaced = false;
      handRiseT = ctx?.reducedMotion ? 1 : 0;
      repose();
    },
    scrub(t) {
      scrubT = t;
      repose();
    },
    update(dt) {
      if (!ctx || !hand) return;
      if (pokeGlow > 0) pokeGlow = Math.max(0, pokeGlow - dt / 0.35);
      if (front && pressStartDemoArmed()) mountPressStartHandFront(front, ctx.root);

      if (!ctx.reducedMotion && pressStartDemoArmed()) {
        ambient += dt;
      }
      const sway = ctx.reducedMotion ? 0 : Math.sin(ambient * 1.2) * 0.5;
      const viewDistance = ctx.subjectFrameDistance.value;
      const vis = handVisibleHeight(viewDistance, ctx.camera.fov, ctx.camera.aspect);
      let follow: Vector3 | undefined;
      if (!ctx.reducedMotion) {
        handRiseT = Math.min(handRiseT + dt / cfg.hand.riseS, 1);
      }

      if (!ctx.reducedMotion) {
        fingertipWorldFromNdc(
          ctx.camera,
          viewDistance,
          pointerSeen ? pointerNx : 0,
          pointerSeen ? pointerNy : 0,
          true,
          fingertipGoal,
        );
        easeToward(
          fingertipCurrent,
          fingertipGoal,
          pointerSeen ? cfg.hand.easePerFrame : 1,
          dt,
          !fingertipPlaced || !pointerSeen,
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
        vis,
        handRiseT,
      );
    },
    teardown() {
      clearPressStartFrontRegistry();
      ctx = front = undefined;
    },
  };
}