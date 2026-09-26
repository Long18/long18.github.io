import { PerspectiveCamera } from 'three';

import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';

export type PlayerStageView = StageView<StageContext> & {
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};
import { getPlayerConfig, playerCamera } from './player-config';
import { buildBackdropModelSubject } from './subjects/backdrop-model-subject';
import { buildBackdropSubject } from './subjects/backdrop-subject';
import { buildGodRaysSubject } from './subjects/god-rays-subject';
import { buildHandsModelSubject } from './subjects/hands-model-subject';
import { buildHandsSubject } from './subjects/hands-subject';
import { buildKnightModelSubject } from './subjects/knight-model-subject';
import { buildKnightSubject } from './subjects/knight-subject';
import { buildPaperSubject } from './subjects/paper-subject';
import { buildSparksSubject } from './subjects/sparks-subject';

function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

function layoutUnit(camera: PerspectiveCamera): number {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const z = Math.max(7.2, 4.8 / (2 * camera.aspect * tan));
  const h = 2 * z * tan;
  const w = h * camera.aspect;
  const wide = smoothstep((camera.aspect - 0.7) / 0.6);
  return w * (1 + 0.8 * (1 - wide));
}

export function createPlayerView(): StageView<StageContext> {
  let ctx: StageContext | null = null;
  let config = getPlayerConfig('high');
  let progress = 0;
  let time = 0;
  let scrollSpeed = 0;
  let trackerBound = false;
  let cheerT = 0;

  const backdrop = { current: null as ReturnType<typeof buildBackdropSubject> | null };
  const hands = { current: null as ReturnType<typeof buildHandsSubject> | null };
  const knight = { current: null as ReturnType<typeof buildKnightSubject> | null };
  const sparks = { current: null as ReturnType<typeof buildSparksSubject> | null };
  const godRays = { current: null as ReturnType<typeof buildGodRaysSubject> | null };
  const paper = { current: null as ReturnType<typeof buildPaperSubject> | null };

  const applyScrub = (): void => {
    if (!ctx || !backdrop.current || !hands.current || !knight.current) return;

    const { beats } = config;
    const closeness = beatWindow(progress, beats.handsClose.from, beats.handsClose.to);
    const handEase = smoothstep(closeness);
    const grown = beatWindow(progress, beats.playerAppear.from, beats.playerAppear.to);
    const sparksIn = beatWindow(progress, beats.sparks.from, beats.sparks.to);
    const rays = beatWindow(progress, beats.godRays.from, beats.godRays.to);
    const paperRise = beatWindow(progress, beats.paperRise.from, beats.paperRise.to);

    const unit = layoutUnit(ctx.camera);
    const wide = smoothstep((ctx.camera.aspect - 0.7) / 0.6);
    const meetX = config.hands.meet[0] * unit * wide;
    const meetY = config.hands.meet[1] * unit * (1 + 0.02 * (1 - wide));

    const face = beatWindow(progress, beats.playerFaceViewer.from, beats.playerFaceViewer.to);
    const turnY =
      progress < config.knight.cheerAt
        ? (1 - face) * 0.9
        : smoothstep((progress - 0.9) / 0.1) * 0.9;

    const curl = 0.14 + 0.2 * handEase;
    const bobL = ctx.reducedMotion ? 0 : Math.sin(time * 0.9) * 0.012 * unit;
    const bobR = ctx.reducedMotion ? 0 : Math.sin(time * 0.9 + 2.4) * 0.012 * unit;

    backdrop.current.pose({
      parallaxX: 0,
      parallaxY: 0,
      scrollLift: smoothstep(progress),
      breathY: ctx.reducedMotion ? 0 : Math.sin(time * 0.13) * 0.08,
    });

    hands.current.pose({
      closeness: handEase,
      meetX,
      meetY,
      unit,
      bobL,
      bobR,
      curl,
    });

    const hopY =
      cheerT > 0 ? 0.12 * unit * Math.sin(Math.min(cheerT, 1) * Math.PI) : 0;
    knight.current.pose({
      meetX,
      meetY,
      grown,
      turnY,
      hopY,
      unit,
      tileWobble: ctx.reducedMotion ? 0 : Math.sin(time * 0.4) * 0.08,
    });

    sparks.current?.pose({
      entry: sparksIn,
      driftPhase: time + scrollSpeed * 0.25,
    });
    godRays.current?.pose({ rays });
    paper.current?.pose({ rise: paperRise });
  };

  const view: PlayerStageView = {
    camera: playerCamera,
    pickables() {
      return knight.current ? [knight.current.group] : [];
    },
    poke(id) {
      if (id === 'knight') cheerT = 1;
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

      stageCtx.root.add(
        backdrop.current.group,
        hands.current.group,
        godRays.current.group,
        sparks.current.group,
        knight.current.group,
        paper.current.group,
      );
    },

    enter() {
      progress = 0;
      time = 0;
      applyScrub();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      applyScrub();
    },

    update(dt, speed) {
      if (!ctx || dt <= 0) return;
      scrollSpeed = speed;
      if (cheerT > 0) cheerT = Math.max(0, cheerT - dt / 0.45);
      if (!ctx.reducedMotion) time += dt;
      applyScrub();
    },

    teardown() {
      cheerT = 0;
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
      ctx = null;
    },
  };
  return view;
}