import { PerspectiveCamera, type Camera, type Scene, type WebGLRenderer } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';

import type { EngineHandoverSnapshot, EngineSnapshot } from '../../core/engine/snapshot';
import type { StagePalette } from '../../stages/stage-context';
import { NEUTRAL_GRADE } from '../grade-config';
import { createCoverPass } from './cover-pass';
import { createGradePass, type GradePassHandle } from './grade-pass';
import type { GradeUniforms } from './grade-ease';
import {
  handoverRenderScale,
  paperAmountForHandover,
  shouldCaptureOutgoingFrame,
} from './handover-render';
import { holdGradeForCover } from './hold-grade-target';

export type PassChain = {
  composer: EffectComposer;
  grade: GradePassHandle;
  resize: (width: number, height: number) => void;
  render: (
    scene: Scene,
    camera: Camera,
    snapshot: EngineSnapshot,
    dt: number,
    time: number,
    gradeTarget: GradeUniforms,
    tintColor: [number, number, number],
    reducedMotion: boolean,
    onFrameKept: () => void,
  ) => number;
  dispose: () => void;
  passNames: () => string[];
};

export function createPassChain(renderer: WebGLRenderer, scene: Scene): PassChain {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, new PerspectiveCamera(30, 1, 0.1, 100));
  const grade = createGradePass();
  const cover = createCoverPass();
  const output = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(grade.pass);
  composer.addPass(cover.pass);
  composer.addPass(output);

  let lastHandover: EngineHandoverSnapshot | null = null;

  const endHandoverIfNeeded = (handover: EngineHandoverSnapshot | null): void => {
    if (lastHandover && !handover) cover.resetCapture();
    lastHandover = handover;
  };

  const resize = (width: number, height: number): void => {
    composer.setSize(width, height);
    cover.resize(width, height);
  };

  const render = (
    scene: Scene,
    camera: Camera,
    snapshot: EngineSnapshot,
    dt: number,
    time: number,
    gradeTarget: GradeUniforms,
    tintColor: [number, number, number],
    reducedMotion: boolean,
    onFrameKept: () => void,
  ): number => {
    renderPass.scene = scene;
    renderPass.camera = camera;

    const handover = snapshot.handover;
    const holdActive =
      (snapshot.gate?.holding ?? false) || (snapshot.gate?.holdProgress ?? 0) > 0;

    const paperFromCover = paperAmountForHandover(handover, reducedMotion);
    gradeTarget = { ...gradeTarget, paper: Math.max(gradeTarget.paper, paperFromCover) };

    grade.tick(dt, holdActive, gradeTarget, tintColor, time, !reducedMotion);

    cover.tick(handover, time, reducedMotion);
    const needCapture = shouldCaptureOutgoingFrame(
      handover,
      cover.outgoingCaptured(),
      reducedMotion,
    );
    if (needCapture) {
      cover.captureOutgoing(renderer, scene, camera, onFrameKept);
    }
    endHandoverIfNeeded(handover);

    composer.render();
    return handoverRenderScale(handover);
  };

  return {
    composer,
    grade,
    resize,
    render,
    dispose() {
      cover.dispose();
      grade.pass.dispose?.();
      composer.dispose();
    },
    passNames: () => composer.passes.map((p) => p.constructor.name),
  };
}

export function neutralGradeTarget(): GradeUniforms {
  return {
    exposure: NEUTRAL_GRADE.exposure,
    contrast: NEUTRAL_GRADE.contrast,
    tint: NEUTRAL_GRADE.tint,
    vignette: NEUTRAL_GRADE.vignette,
    grain: NEUTRAL_GRADE.grain,
    paper: 0,
  };
}

export function holdGradeFromSnapshot(
  snapshot: EngineSnapshot,
  palette: StagePalette,
  viewLook: number,
): { grade: GradeUniforms; zoom: number; tintColor: [number, number, number] } {
  const gate = snapshot.gate;
  const p = Math.max(gate?.holdProgress ?? 0, viewLook);
  if (p <= 0) {
    return { grade: neutralGradeTarget(), zoom: 0, tintColor: [0.79, 0.56, 0.02] };
  }
  const cover = gate?.cover ?? 'shatter';
  const hold = holdGradeForCover(cover, p, palette);
  return { grade: hold.grade, zoom: Math.max(0, 1 - hold.zoom), tintColor: hold.tintColor };
}