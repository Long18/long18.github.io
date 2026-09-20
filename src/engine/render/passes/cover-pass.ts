import {
  Color,
  Scene,
  ShaderMaterial,
  UniformsUtils,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

import type { CoverKind } from '../../core/covers/cover-kind';
import type { EngineHandoverSnapshot } from '../../core/engine/snapshot';
import { COVER_FRAGMENT } from '../shaders/cover.glsl';
import {
  coverPassActive,
  paperAmountForHandover,
  tunnelWhiteForHandover,
} from './handover-render';

const coverVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const coverShader = {
  uniforms: {
    tDiffuse: { value: null },
    tOutgoing: { value: null },
    uTime: { value: 0 },
    uT: { value: 0 },
    uKind: { value: 0 },
    uWhite: { value: 0 },
    uImpact: { value: [0.72, 0.22] },
    uUseOutgoing: { value: 0 },
  },
  vertexShader: coverVertex,
  fragmentShader: COVER_FRAGMENT,
};

function kindUniform(kind: CoverKind): number {
  if (kind === 'paper') return 0;
  if (kind === 'shatter') return 1;
  if (kind === 'tunnel') return 2;
  return 0;
}

export type CoverPassHandle = {
  pass: ShaderPass;
  setActive: (active: boolean) => void;
  tick: (
    handover: EngineHandoverSnapshot | null,
    time: number,
    reducedMotion: boolean,
  ) => void;
  captureOutgoing: (
    renderer: WebGLRenderer,
    scene: Scene,
    camera: Camera,
    onFrameKept: () => void,
  ) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
  outgoingCaptured: () => boolean;
  resetCapture: () => void;
};

export function createCoverPass(): CoverPassHandle {
  const material = new ShaderMaterial({
    uniforms: UniformsUtils.clone(coverShader.uniforms),
    vertexShader: coverShader.vertexShader,
    fragmentShader: coverShader.fragmentShader,
  });
  const pass = new ShaderPass(material);
  pass.enabled = false;

  let target: WebGLRenderTarget | null = null;
  let captured = false;

  const ensureTarget = (w: number, h: number): void => {
    if (target && target.width === w && target.height === h) return;
    target?.dispose();
    target = new WebGLRenderTarget(w, h, { depthBuffer: true });
    material.uniforms.tOutgoing.value = target.texture;
  };

  return {
    pass,
    setActive(active) {
      pass.enabled = active;
    },
    tick(handover, time, reducedMotion) {
      const active = coverPassActive(handover);
      pass.enabled = active;
      if (!handover || !active) {
        material.uniforms.uUseOutgoing.value = 0;
        return;
      }
      const kind = handover.cover;
      material.uniforms.uT.value = handover.t;
      material.uniforms.uTime.value = time;
      material.uniforms.uKind.value = kindUniform(kind);
      material.uniforms.uWhite.value =
        kind === 'paper'
          ? paperAmountForHandover(handover, reducedMotion)
          : tunnelWhiteForHandover(handover, reducedMotion);
      material.uniforms.uUseOutgoing.value =
        kind === 'shatter' && captured ? 1 : 0;
    },
    captureOutgoing(renderer, scene, camera, onFrameKept) {
      if (captured || !target) return;
      const prev = new Color();
      renderer.getClearColor(prev);
      const prevAlpha = renderer.getClearAlpha();
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(prev, prevAlpha);
      captured = true;
      onFrameKept();
    },
    resize(width, height) {
      if (width <= 0 || height <= 0) return;
      ensureTarget(width, height);
    },
    dispose() {
      target?.dispose();
      target = null;
      material.dispose();
    },
    outgoingCaptured: () => captured,
    resetCapture() {
      captured = false;
      material.uniforms.uUseOutgoing.value = 0;
    },
  };
}