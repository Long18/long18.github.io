import type { Camera, Scene, WebGLRenderer } from 'three';

import type { EngineHandoverSnapshot, EngineSnapshot } from '../../core/engine/snapshot';
import type { StagePalette } from '../../stages/stage-context';
import { neutralGradeLook } from '../grade-config';
import { gradeUniformsFromLook } from './grade-ease';
import { buildPassChain, resizeBuiltPassChain, syncPassChainCamera, type BuiltPassChain } from './pass-chain-build';
import { createFrostDrive, type FrostDrive } from './frost-drive';
import { passChainSlotEnabled, tickPassChainFrame } from './pass-chain-frame';
import { createPassWarmup } from './pass-warmup';
import type { GradeUniforms } from './grade-ease';
import { holdGradeForCover } from './hold-grade-target';

export type { GradeLook } from '../grade-config';

export type PassChain = {
  composer: BuiltPassChain['composer'];
  frontScene: BuiltPassChain['frontScene'];
  grade: BuiltPassChain['grade'];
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
    palette: StagePalette,
    pointerNdc: [number, number],
  ) => number;
  dispose: () => void;
  passNames: () => string[];
  slotEnabled: (snapshot: EngineSnapshot) => Record<string, boolean>;
};

export function createPassChain(renderer: WebGLRenderer, scene: Scene): PassChain {
  const built = buildPassChain(renderer, scene);
  const warmup = createPassWarmup();
  const frostDrive: FrostDrive = createFrostDrive();
  let lastHandover: EngineHandoverSnapshot | null = null;

  return {
    composer: built.composer,
    frontScene: built.frontScene,
    grade: built.grade,
    resize(width, height) {
      resizeBuiltPassChain(built, width, height);
    },
    render(scene, camera, snapshot, dt, time, gradeTarget, tintColor, reducedMotion, onFrameKept, palette, pointerNdc) {
      syncPassChainCamera(built, camera);
      const result = tickPassChainFrame({
        built,
        renderer,
        scene,
        camera,
        snapshot,
        dt,
        time,
        gradeTarget,
        tintColor,
        palette,
        reducedMotion,
        warmup,
        onFrameKept,
        lastHandover,
        pointerNdc,
        frostDrive,
      });
      lastHandover = result.lastHandover;
      return result.scale;
    },
    dispose() {
      built.cover.dispose();
      built.frost.dispose();
      built.grade.pass.dispose?.();
      built.composer.dispose();
      warmup.reset();
    },
    passNames: () => built.composer.passes.map((p) => p.constructor.name),
    slotEnabled: (snapshot) => passChainSlotEnabled(built, snapshot),
  };
}

export function neutralGradeTarget(): GradeUniforms {
  return gradeUniformsFromLook(neutralGradeLook());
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