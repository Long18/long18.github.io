import type { GradeLook } from '../../render/grade-config';
import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { getPlayerConfig, playerCamera } from './player-config';
import { posePlayerStage } from './player-view-pose';
import { buildBackdropModelSubject } from './subjects/backdrop-model-subject';
import { buildBackdropSubject } from './subjects/backdrop-subject';
import { buildGodRaysSubject } from './subjects/god-rays-subject';
import { buildHandsModelSubject } from './subjects/hands-model-subject';
import { buildHandsSubject } from './subjects/hands-subject';
import { buildKnightModelSubject } from './subjects/knight-model-subject';
import { buildKnightSubject } from './subjects/knight-subject';
import { buildPaperSubject } from './subjects/paper-subject';
import { buildPlayerCoinRingSubject } from './subjects/player-coin-ring-subject';
import { buildSparksSubject } from './subjects/sparks-subject';

const SCRUB_SMOOTH = 0.15;
export type PlayerStageView = StageView<StageContext> & {
  readonly look: GradeLook;
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};

export function createPlayerView(): StageView<StageContext> {
  let ctx: StageContext | null = null;
  let config = getPlayerConfig('high');
  let progress = 0;
  let time = 0;
  let scrollSpeed = 0;
  let trackerBound = false;
  let cheerT = 0;
  let smoothedScrub = 0;
  let snapScrub = true;
  let colourSeep = 0;
  let orbitAngle = 0;
  let gradeLook: GradeLook = { exposure: 1, contrast: 1, saturation: 1, tintAmount: 0, ripple: 0, rippleAt: [0.5, 0.5], rippleWidth: 0.35, rays: 0, raysAt: [0.5, 1.1], grain: 0.045, vignette: 0.18, zoom: 1, paper: 0 };

  const backdrop = { current: null as ReturnType<typeof buildBackdropSubject> | null };
  const hands = { current: null as ReturnType<typeof buildHandsSubject> | null };
  const knight = { current: null as ReturnType<typeof buildKnightSubject> | null };
  const sparks = { current: null as ReturnType<typeof buildSparksSubject> | null };
  const godRays = { current: null as ReturnType<typeof buildGodRaysSubject> | null };
  const paper = { current: null as ReturnType<typeof buildPaperSubject> | null };
  const coins = { current: null as ReturnType<typeof buildPlayerCoinRingSubject> | null };

  const applyScrub = (): void => {
    if (!ctx || !backdrop.current || !hands.current || !knight.current) return;
    gradeLook = posePlayerStage({
      ctx,
      config,
      progress,
      time,
      scrollSpeed,
      smoothedScrub,
      cheerT,
      colourSeep,
      orbitAngle,
      subjects: {
        backdrop: backdrop.current,
        hands: hands.current,
        knight: knight.current,
        sparks: sparks.current,
        godRays: godRays.current,
        paper: paper.current,
        coins: coins.current,
      },
    });
  };

  const view: PlayerStageView = {
    camera: playerCamera,
    get look() {
      return gradeLook;
    },
    subject() {
      return [hands.current, knight.current, coins.current].flatMap((s) => (s ? [s.group] : []));
    },
    pickables() {
      const items = knight.current ? [knight.current.group] : [];
      if (hands.current) items.push(hands.current.group);
      coins.current?.pickables().forEach((c) => items.push(c));
      return items;
    },
    poke(id) {
      if (id === 'knight') {
        cheerT = 1;
        knight.current?.cheer?.();
        return;
      }
      if (id.startsWith('player-coin-')) {
        coins.current?.pokeFlip(id);
        applyScrub();
        return;
      }
      if (id === 'hand-left' || id === 'hand-right') {
        coins.current?.pokeWave();
        applyScrub();
      }
    },
    async build(stageCtx) {
      ctx = stageCtx;
      config = getPlayerConfig(stageCtx.tier);
      trackerBound = true;

      if (stageCtx.assets) {
        try {
          backdrop.current = await buildBackdropModelSubject(stageCtx);
        } catch {
          backdrop.current = buildBackdropSubject(stageCtx);
        }
        try {
          hands.current = await buildHandsModelSubject(stageCtx, config);
        } catch {
          hands.current = buildHandsSubject(stageCtx, config);
        }
        try {
          knight.current = await buildKnightModelSubject(stageCtx, config);
        } catch {
          knight.current = buildKnightSubject(stageCtx, config);
        }
      } else {
        backdrop.current = buildBackdropSubject(stageCtx);
        hands.current = buildHandsSubject(stageCtx, config);
        knight.current = buildKnightSubject(stageCtx, config);
      }

      sparks.current = buildSparksSubject(stageCtx, config);
      godRays.current = buildGodRaysSubject(stageCtx, config);
      paper.current = buildPaperSubject(stageCtx);
      coins.current = buildPlayerCoinRingSubject(stageCtx, config);

      stageCtx.root.add(
        backdrop.current.group,
        hands.current.group,
        godRays.current.group,
        sparks.current.group,
        coins.current.group,
        knight.current.group,
        paper.current.group,
      );
    },

    enter() {
      progress = 0;
      time = 0;
      snapScrub = true;
      smoothedScrub = 0;
      colourSeep = 0;
      orbitAngle = 0;
      applyScrub();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      const target = beatWindow(progress, 0.01, 1) * config.hands.scrubSpan;
      if (snapScrub) smoothedScrub = target;
      applyScrub();
    },

    update(dt, speed) {
      if (!ctx || dt <= 0) return;
      scrollSpeed = speed;
      const target = beatWindow(progress, 0.01, 1) * config.hands.scrubSpan;
      if (snapScrub) {
        smoothedScrub = target;
        snapScrub = false;
      } else {
        smoothedScrub += (target - smoothedScrub) * (1 - (1 - SCRUB_SMOOTH) ** (dt * 60));
      }
      if (cheerT > 0) cheerT = Math.max(0, cheerT - dt / 0.45);
      if (!ctx.reducedMotion) {
        time += dt;
        orbitAngle += dt * config.coins.spinRadPerSec * Math.max(0.3, 1 + 3 * speed);
        colourSeep = Math.min(1, colourSeep + dt / config.colourSeepSec);
      }
      knight.current?.tick?.(dt, speed);
      sparks.current?.tick(time, speed);
      applyScrub();
    },

    teardown() {
      cheerT = 0;
      knight.current?.dispose?.();
      if (trackerBound && ctx) {
        ctx.tracker.release();
        trackerBound = false;
      }
      backdrop.current = null;
      hands.current = null;
      knight.current = null;
      sparks.current = null;
      godRays.current = null;
      paper.current = null;
      coins.current = null;
      ctx = null;
    },
  };
  return view;
}