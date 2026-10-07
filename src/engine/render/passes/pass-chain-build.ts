import {
  HalfFloatType,
  PerspectiveCamera,
  Scene,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from 'three';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import { createBloomPass, resizeBloomPass } from './bloom-pass';
import { createCoverPass } from './cover-pass';
import { createDofPass } from './dof-pass';
import { createFrostPass, type FrostPassHandle } from './frost-pass';
import { createFrontRenderPass, createFrontScene } from './front-pass';
import { createGradePass, type GradePassHandle } from './grade-pass';

export type BuiltPassChain = {
  composer: EffectComposer;
  renderPass: RenderPass;
  dofPass: BokehPass;
  frost: FrostPassHandle;
  frontPass: RenderPass;
  frontScene: Scene;
  bloomPass: UnrealBloomPass;
  toneMapPass: OutputPass;
  grade: GradePassHandle;
  cover: ReturnType<typeof createCoverPass>;
};

export function buildPassChain(
  renderer: WebGLRenderer,
  scene: Scene,
): BuiltPassChain {
  // Bloom draws into this target. A multisampled resolve kept only a band of the frame.
  const msaaTarget = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: 0,
  });
  const composer = new EffectComposer(renderer, msaaTarget);
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const renderPass = new RenderPass(scene, camera);
  const dofPass = createDofPass(scene, camera);
  const frost = createFrostPass();
  const frontScene = createFrontScene();
  const frontPass = createFrontRenderPass(frontScene, camera);
  const bloomPass = createBloomPass();
  const toneMapPass = new OutputPass();
  const grade = createGradePass();
  const cover = createCoverPass();

  composer.addPass(renderPass);
  composer.addPass(dofPass);
  composer.addPass(frost.pass);
  composer.addPass(frontPass);
  composer.addPass(bloomPass);
  composer.addPass(toneMapPass);
  composer.addPass(grade.pass);
  composer.addPass(cover.pass);
  cover.pass.renderToScreen = true;

  return {
    composer,
    renderPass,
    dofPass,
    frost,
    frontPass,
    frontScene,
    bloomPass,
    toneMapPass,
    grade,
    cover,
  };
}

export function syncPassChainCamera(built: BuiltPassChain, camera: Camera): void {
  built.renderPass.camera = camera;
  built.dofPass.camera = camera;
  built.frontPass.camera = camera;
}

export function resizeBuiltPassChain(built: BuiltPassChain, width: number, height: number): void {
  built.composer.setSize(width, height);
  resizeBloomPass(built.bloomPass, width, height);
  built.frost.resize(width, height);
  built.cover.resize(width, height);
}