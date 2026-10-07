import type { PerspectiveCamera } from 'three';

import type { GradeLook } from '../../render/grade-config';
import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import { gradeLookForPlayer } from './player-grade-look';
import type { PlayerConfig } from './player-config';
import type { buildBackdropSubject } from './subjects/backdrop-subject';
import type { buildGodRaysSubject } from './subjects/god-rays-subject';
import type { buildHandsSubject } from './subjects/hands-subject';
import type { buildKnightSubject } from './subjects/knight-subject';
import type { buildPaperSubject } from './subjects/paper-subject';
import type { buildPlayerCoinRingSubject } from './subjects/player-coin-ring-subject';
import type { buildSparksSubject } from './subjects/sparks-subject';

function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

export type PlayerLayoutFrame = {
  z: number;
  w: number;
  h: number;
  unit: number;
  wide: number;
};

function viewFrustumScale(camera: PerspectiveCamera): { w: number; h: number } {
  const view = camera.view;
  if (!view?.enabled || !view.fullWidth || !view.fullHeight) {
    return { w: 1, h: 1 };
  }
  return { w: view.width / view.fullWidth, h: view.height / view.fullHeight };
}

export function layoutFrame(camera: PerspectiveCamera): PlayerLayoutFrame {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const { w: wScale, h: hScale } = viewFrustumScale(camera);
  const z = Math.max(7.2, 4.8 / (2 * camera.aspect * tan));
  const hFull = 2 * z * tan;
  const wFull = hFull * camera.aspect;
  const h = hFull * hScale;
  const w = wFull * wScale;
  const aspect = w / Math.max(h, 1e-6);
  const wide = smoothstep((aspect - 0.7) / 0.6);
  const unit = w * (1 + 0.8 * (1 - wide));
  return { z, w, h, unit, wide };
}

/** Port `player.js` `view(cam)`: a slow push and rise toward the meeting point (pointer rig left out). */
export function posePlayerCamera(
  camera: PerspectiveCamera,
  config: PlayerConfig,
  closeness: number,
  time: number,
): void {
  const { z, w, h, wide } = layoutFrame(camera);
  const ps = smoothstep(closeness);
  const meetX = config.hands.meet[0] * w * wide;
  const meetY = (config.hands.meet[1] + 0.02 * (1 - wide)) * h;
  camera.position.set(
    Math.sin(time * 0.11) * 0.012 * w,
    (-0.03 + 0.08 * ps) * h + Math.sin(time * 0.09 + 2) * 0.008 * h,
    z * (1 - 0.1 * ps),
  );
  camera.lookAt(meetX * 0.35, meetY * 0.35, 0);
  camera.updateMatrixWorld();
}

/** Hand and coin scale reference (Port `frame.unit`). */
export function layoutUnit(camera: PerspectiveCamera): number {
  return layoutFrame(camera).unit;
}

export type PlayerSubjects = {
  backdrop: ReturnType<typeof buildBackdropSubject>;
  hands: ReturnType<typeof buildHandsSubject>;
  knight: ReturnType<typeof buildKnightSubject>;
  sparks: ReturnType<typeof buildSparksSubject> | null;
  godRays: ReturnType<typeof buildGodRaysSubject> | null;
  paper: ReturnType<typeof buildPaperSubject> | null;
  coins: ReturnType<typeof buildPlayerCoinRingSubject> | null;
};

export type PlayerPoseInput = {
  ctx: StageContext;
  config: PlayerConfig;
  progress: number;
  time: number;
  scrollSpeed: number;
  smoothedScrub: number;
  cheerT: number;
  colourSeep: number;
  orbitAngle: number;
  subjects: PlayerSubjects;
};

export function posePlayerStage(input: PlayerPoseInput): GradeLook {
  const {
    ctx,
    config,
    progress,
    time,
    scrollSpeed,
    smoothedScrub,
    cheerT,
    colourSeep,
    orbitAngle,
    subjects,
  } = input;
  const { beats } = config;
  const handEase = smoothstep(smoothedScrub / config.hands.scrubSpan);
  const grown = beatWindow(progress, beats.playerAppear.from, beats.playerAppear.to);
  const sparksIn = beatWindow(progress, beats.sparks.from, beats.sparks.to);
  const rays = beatWindow(progress, beats.godRays.from, beats.godRays.to);
  const paperRise = beatWindow(progress, beats.paperRise.from, beats.paperRise.to);

  const frame = layoutFrame(ctx.camera);
  const { w, h, unit, wide } = frame;
  const meetX = config.hands.meet[0] * w * wide;
  const meetY = (config.hands.meet[1] + 0.02 * (1 - wide)) * h;

  const face = beatWindow(progress, beats.playerFaceViewer.from, beats.playerFaceViewer.to);
  const turnY =
    progress < config.knight.cheerAt
      ? (1 - face) * 0.9
      : smoothstep((progress - 0.9) / 0.1) * 0.9;

  const curl = 0.14 + 0.2 * handEase;
  const bobL = ctx.reducedMotion ? 0 : Math.sin(time * 0.9) * 0.012 * w;
  const bobR = ctx.reducedMotion ? 0 : Math.sin(time * 0.9 + 2.4) * 0.012 * w;
  const bobLiftL = ctx.reducedMotion ? 0 : Math.cos(time * 0.7) * 0.008 * w;
  const bobLiftR = ctx.reducedMotion ? 0 : Math.cos(time * 0.7 + 1) * 0.008 * w;

  subjects.backdrop.pose({
    parallaxX: 0,
    parallaxY: 0,
    scrollLift: smoothstep(progress),
    breathY: ctx.reducedMotion ? 0 : Math.sin(time * 0.13) * 0.08,
  });

  subjects.hands.setTime?.(time);
  subjects.hands.pose({
    closeness: handEase,
    meetX,
    meetY,
    unit,
    viewW: w,
    bobL,
    bobR,
    bobLiftL,
    bobLiftR,
    curl,
  });

  const hopY = cheerT > 0 ? 0.15 * Math.sin(Math.min(cheerT, 1) * Math.PI) : 0;
  subjects.knight.setProgress?.(progress);
  subjects.knight.pose({
    meetX,
    meetY: meetY - 0.02 * h,
    grown,
    turnY,
    hopY,
    unit,
    tileWobble: ctx.reducedMotion ? 0 : Math.sin(time * 0.4) * 0.08,
  });

  subjects.sparks?.pose({ entry: sparksIn, driftPhase: time + scrollSpeed * 0.25, meetX, unit, speed: scrollSpeed });
  subjects.godRays?.pose({ rays });
  subjects.paper?.pose({ rise: paperRise });
  subjects.coins?.pose({ progress, meetX, meetY, unit, orbitAngle });

  return gradeLookForPlayer(progress, colourSeep, beats, rays, config.godRays.maxOpacity);
}