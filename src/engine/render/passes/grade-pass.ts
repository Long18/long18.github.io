import { ShaderMaterial, UniformsUtils } from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

import { NEUTRAL_GRADE } from '../grade-config';
import { GRADE_FRAGMENT, GRADE_VERTEX } from '../shaders/grade.glsl';
import {
  easeGradeToward,
  type GradeUniforms,
} from './grade-ease';

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uExposure: { value: NEUTRAL_GRADE.exposure },
    uContrast: { value: NEUTRAL_GRADE.contrast },
    uTint: { value: NEUTRAL_GRADE.tint },
    uTintColor: { value: [0.79, 0.56, 0.02] },
    uVignette: { value: NEUTRAL_GRADE.vignette },
    uGrain: { value: NEUTRAL_GRADE.grain },
    uPaper: { value: 0 },
    uAnimateGrain: { value: 1 },
  },
  vertexShader: GRADE_VERTEX,
  fragmentShader: GRADE_FRAGMENT,
};

export type GradePassHandle = {
  pass: ShaderPass;
  tick: (
    dt: number,
    holdActive: boolean,
    target: GradeUniforms,
    tintColor: [number, number, number],
    time: number,
    animateGrain: boolean,
  ) => void;
  readUniforms: () => GradeUniforms;
  setPaper: (amount: number) => void;
};

export function createGradePass(): GradePassHandle {
  const material = new ShaderMaterial({
    uniforms: UniformsUtils.clone(gradeShader.uniforms),
    vertexShader: gradeShader.vertexShader,
    fragmentShader: gradeShader.fragmentShader,
  });
  const pass = new ShaderPass(material);

  let current: GradeUniforms = {
    exposure: NEUTRAL_GRADE.exposure,
    contrast: NEUTRAL_GRADE.contrast,
    tint: NEUTRAL_GRADE.tint,
    vignette: NEUTRAL_GRADE.vignette,
    grain: NEUTRAL_GRADE.grain,
    paper: 0,
  };

  const apply = (): void => {
    const u = material.uniforms;
    u.uExposure.value = current.exposure;
    u.uContrast.value = current.contrast;
    u.uTint.value = current.tint;
    u.uVignette.value = current.vignette;
    u.uGrain.value = current.grain;
    u.uPaper.value = current.paper;
  };

  return {
    pass,
    tick(dt, holdActive, target, tintColor, time, animateGrain) {
      current = easeGradeToward(current, target, dt, holdActive);
      apply();
      material.uniforms.uTintColor.value = tintColor;
      material.uniforms.uTime.value = time;
      material.uniforms.uAnimateGrain.value = animateGrain ? 1 : 0;
    },
    readUniforms: () => ({ ...current }),
    setPaper(amount) {
      current = { ...current, paper: amount };
      apply();
    },
  };
}