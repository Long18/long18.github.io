import {
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

import {
  FROST_SCREEN_FRAGMENT,
  FROST_TRAIL_FRAGMENT,
  frostVertexShader,
} from '../shaders/frost.glsl';

const trailShader = {
  uniforms: {
    uPrevious: { value: null },
    uCursor: { value: new Vector2(0.5, 0.5) },
    uRadius: { value: 0.07 },
    uStrength: { value: 0 },
    uFade: { value: 1 },
    uHeadFade: { value: 1 },
    uAspect: { value: 1 },
    uSpread: { value: 0 },
    uStep: { value: 0 },
    uAxis: { value: new Vector2(1, 0) },
  },
  vertexShader: frostVertexShader,
  fragmentShader: FROST_TRAIL_FRAGMENT,
};

const frostShader = {
  uniforms: {
    tDiffuse: { value: null },
    tTrail: { value: null },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uFreeze: { value: 0 },
    uMelt: { value: 0 },
    uWhite: { value: 0 },
    uPaper: { value: new Color() },
    uEdge: { value: new Color() },
  },
  vertexShader: frostVertexShader,
  fragmentShader: FROST_SCREEN_FRAGMENT,
};

export type FrostPassHandle = {
  pass: ShaderPass;
  tick: (
    time: number,
    aspect: number,
    cursor: [number, number],
    strokeStrength: number,
    freeze: number,
    melt: number,
    white: number,
    paper: [number, number, number],
    edge: [number, number, number],
  ) => void;
  renderTrail: (renderer: WebGLRenderer) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

export function createFrostPass(): FrostPassHandle {
  const pass = new ShaderPass(
    new ShaderMaterial({
      uniforms: UniformsUtils.clone(frostShader.uniforms),
      vertexShader: frostShader.vertexShader,
      fragmentShader: frostShader.fragmentShader,
    }),
  );
  pass.enabled = false;

  const trailMat = new ShaderMaterial({
    uniforms: UniformsUtils.clone(trailShader.uniforms),
    vertexShader: trailShader.vertexShader,
    fragmentShader: trailShader.fragmentShader,
  });
  const trailScene = new Scene();
  const trailCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const trailMesh = new Mesh(new PlaneGeometry(2, 2), trailMat);
  trailScene.add(trailMesh);

  let trailTarget: WebGLRenderTarget | null = null;
  let trailPing: WebGLRenderTarget | null = null;

  const ensureTrail = (w: number, h: number): void => {
    const tw = Math.max(1, Math.floor(w * 0.25));
    const th = Math.max(1, Math.floor(h * 0.25));
    if (trailTarget && trailTarget.width === tw && trailTarget.height === th) return;
    trailTarget?.dispose();
    trailPing?.dispose();
    trailTarget = new WebGLRenderTarget(tw, th);
    trailPing = new WebGLRenderTarget(tw, th);
    pass.material.uniforms.tTrail.value = trailTarget.texture;
  };

  return {
    pass,
    tick(time, aspect, cursor, strokeStrength, freeze, melt, white, paper, edge) {
      const u = pass.material.uniforms;
      u.uTime.value = time;
      u.uAspect.value = aspect;
      u.uFreeze.value = freeze;
      u.uMelt.value = melt;
      u.uWhite.value = white;
      u.uPaper.value.setRGB(paper[0], paper[1], paper[2]);
      u.uEdge.value.setRGB(edge[0], edge[1], edge[2]);
      trailMat.uniforms.uCursor.value.set(cursor[0], cursor[1]);
      trailMat.uniforms.uStrength.value = strokeStrength;
      trailMat.uniforms.uAspect.value = aspect;
    },
    renderTrail(renderer) {
      if (!trailTarget || !trailPing) return;
      trailMat.uniforms.uPrevious.value = trailTarget.texture;
      renderer.setRenderTarget(trailPing);
      renderer.render(trailScene, trailCam);
      const swap = trailTarget;
      trailTarget = trailPing;
      trailPing = swap;
      pass.material.uniforms.tTrail.value = trailTarget.texture;
    },
    resize(width, height) {
      if (width <= 0 || height <= 0) return;
      ensureTrail(width, height);
    },
    dispose() {
      trailTarget?.dispose();
      trailPing?.dispose();
      trailMesh.geometry.dispose();
      trailMat.dispose();
      pass.material.dispose();
    },
  };
}