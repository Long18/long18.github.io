import type { Camera, Scene, WebGLRenderer } from 'three';
import { setDofFocus } from './dof-pass';

import type { EngineSnapshot } from '../../core/engine/snapshot';
import type { StagePalette } from '../../stages/stage-context';
import { syncFrontSceneVisibility } from '../scene-director-wire';
import { frostCursorUv, type FrostDrive } from './frost-drive';
import {
  dofEnabledForTier,
  frontSceneActive,
  frostRequested,
} from './pass-chain-policy';
import type { BuiltPassChain } from './pass-chain-build';
import type { PassWarmup } from './pass-warmup';
import type { GradeUniforms } from './grade-ease';
import {
  coverPassActive,
  handoverRenderScale,
  paperAmountForHandover,
  shouldCaptureOutgoingFrame,
} from './handover-render';

export type PassChainFrameInput = {
  built: BuiltPassChain;
  renderer: WebGLRenderer;
  scene: Scene;
  camera: Camera;
  snapshot: EngineSnapshot;
  dt: number;
  time: number;
  gradeTarget: GradeUniforms;
  tintColor: [number, number, number];
  palette: StagePalette;
  reducedMotion: boolean;
  warmup: PassWarmup;
  onFrameKept: () => void;
  lastHandover: import('../../core/engine/snapshot').EngineHandoverSnapshot | null;
  pointerNdc: [number, number];
  frostDrive: FrostDrive;
};

function hexPaper(palette: StagePalette): [number, number, number] {
  const raw = palette.paper.replace('#', '');
  const n = Number.parseInt(raw.length === 3 ? raw.replace(/(.)/g, '$1$1') : raw, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [
    number,
    number,
    number,
  ];
}

export function tickPassChainFrame(
  input: PassChainFrameInput,
): { scale: number; lastHandover: import('../../core/engine/snapshot').EngineHandoverSnapshot | null } {
  const { built, renderer, scene, camera, snapshot, dt, time, gradeTarget, tintColor, palette, reducedMotion, warmup, onFrameKept } = input;
  let { lastHandover } = input;

  built.renderPass.scene = scene;
  built.renderPass.camera = camera;

  const dofOn = dofEnabledForTier(snapshot.tier);
  built.dofPass.enabled = dofOn;
  const focus = snapshot.stageId === 'explore' ? Math.abs(camera.position.z) : 6;
  setDofFocus(built.dofPass, focus);

  const frostOn = frostRequested(snapshot);
  built.frost.pass.enabled = frostOn;
  if (frostOn) {
    warmup.request('frost');
    const gate = snapshot.gate;
    const paper = hexPaper(palette);
    const edge: [number, number, number] = [paper[0] * 0.9, paper[1] * 0.92, paper[2] * 0.95];
    const aspect = renderer.domElement.clientWidth / Math.max(renderer.domElement.clientHeight, 1);
    const frost = input.frostDrive.tick(dt, gate, reducedMotion, snapshot.loadProgress);
    const cursor = frostCursorUv(input.pointerNdc[0], input.pointerNdc[1]);
    built.frost.tick(
      time,
      aspect,
      cursor,
      frost.strokeStrength,
      frost.freeze,
      frost.melt,
      frost.white,
      paper,
      edge,
    );
    built.frost.renderTrail(renderer, dt, frost.sinceAccepted, frost.spreadStep);
    if (warmup.consumeWarmup('frost')) {
      built.frost.pass.enabled = false;
      built.frost.pass.render(renderer, built.composer.writeBuffer, built.composer.readBuffer, 0, false);
      built.frost.pass.enabled = true;
    }
  }

  syncFrontSceneVisibility(built.frontScene, snapshot.stageId);
  const frontOn = frontSceneActive(built.frontScene.children.length);
  built.frontPass.enabled = frontOn;
  if (frontOn) {
    warmup.request('front');
    if (warmup.consumeWarmup('front')) {
      built.frontPass.enabled = false;
      built.frontPass.render(renderer, built.composer.writeBuffer, built.composer.readBuffer, 0, false);
      built.frontPass.enabled = true;
    }
  }

  const handover = snapshot.handover;
  const holdActive =
    (snapshot.gate?.holding ?? false) || (snapshot.gate?.holdProgress ?? 0) > 0;

  const paperFromCover = paperAmountForHandover(handover, reducedMotion);
  const mergedTarget = { ...gradeTarget, paper: Math.max(gradeTarget.paper, paperFromCover) };

  const aspect = renderer.domElement.clientWidth / Math.max(renderer.domElement.clientHeight, 1);
  const paperRgb = hexPaper(palette);
  built.grade.tick(
    dt,
    holdActive,
    mergedTarget,
    tintColor,
    tintColor,
    time,
    aspect,
    !reducedMotion,
    paperFromCover,
    paperRgb,
  );

  built.cover.tick(handover, time, reducedMotion);
  const needCapture = shouldCaptureOutgoingFrame(
    handover,
    built.cover.outgoingCaptured(),
    reducedMotion,
  );
  if (needCapture) {
    built.cover.captureOutgoing(renderer, scene, camera, onFrameKept);
  }
  if (lastHandover && !handover) built.cover.resetCapture();
  lastHandover = handover;

  built.composer.render();
  return { scale: handoverRenderScale(handover), lastHandover };
}

export function passChainSlotEnabled(built: BuiltPassChain, snapshot: EngineSnapshot): Record<string, boolean> {
  return {
    dof: dofEnabledForTier(snapshot.tier),
    frost: frostRequested(snapshot),
    front: frontSceneActive(built.frontScene.children.length),
    bloom: built.bloomPass.enabled,
    cover: coverPassActive(snapshot.handover),
  };
}