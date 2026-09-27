import { Color, ShaderMaterial, UniformsUtils, Vector2 } from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

import { NEUTRAL_GRADE, neutralGradeLook } from '../grade-config';
import { gradeUniformsFromLook } from './grade-ease';
import { GRADE_FRAGMENT, GRADE_VERTEX } from '../shaders/grade.glsl';
import { easeGradeToward, type GradeUniforms } from './grade-ease';

const gradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uSeed: { value: 0 },
    uAspect: { value: 1 },
    uGrain: { value: NEUTRAL_GRADE.grain },
    uVignette: { value: NEUTRAL_GRADE.vignette },
    uWhite: { value: 0 },
    uPaper: { value: new Color() },
    uExposure: { value: NEUTRAL_GRADE.exposure },
    uContrast: { value: NEUTRAL_GRADE.contrast },
    uSaturation: { value: NEUTRAL_GRADE.saturation },
    uTint: { value: new Color(1, 1, 1) },
    uTintAmount: { value: 0 },
    uRipple: { value: 0 },
    uRippleAt: { value: new Vector2(0.5, 0.5) },
    uRippleTime: { value: 0 },
    uRippleWidth: { value: NEUTRAL_GRADE.rippleWidth },
    uRays: { value: 0 },
    uRaysAt: { value: new Vector2(0.5, 1.1) },
    uRaysColor: { value: new Color(1, 1, 1) },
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
    raysColor: [number, number, number],
    time: number,
    aspect: number,
    animateGrain: boolean,
    white: number,
    paperColor: [number, number, number],
  ) => void;
  readUniforms: () => GradeUniforms;
};

export function createGradePass(): GradePassHandle {
  const material = new ShaderMaterial({
    uniforms: UniformsUtils.clone(gradeShader.uniforms),
    vertexShader: gradeShader.vertexShader,
    fragmentShader: gradeShader.fragmentShader,
  });
  const pass = new ShaderPass(material);

  let current: GradeUniforms = gradeUniformsFromLook(neutralGradeLook());
  let rippleTime = 0;
  let seed = 0;

  const apply = (): void => {
    const u = material.uniforms;
    u.uExposure.value = current.exposure;
    u.uContrast.value = current.contrast;
    u.uSaturation.value = current.saturation;
    u.uTintAmount.value = current.tintAmount;
    u.uRipple.value = current.ripple;
    u.uRippleAt.value.set(current.rippleAt[0], current.rippleAt[1]);
    u.uRippleWidth.value = current.rippleWidth;
    u.uRays.value = current.rays;
    u.uRaysAt.value.set(current.raysAt[0], current.raysAt[1]);
    u.uVignette.value = current.vignette;
    u.uGrain.value = current.grain;
  };

  return {
    pass,
    tick(dt, holdActive, target, tintColor, raysColor, time, aspect, animateGrain, white, paperColor) {
      current = easeGradeToward(current, target, dt, holdActive);
      apply();
      if (current.ripple < 1e-3 && target.ripple <= 0) {
        rippleTime = 0;
        material.uniforms.uRipple.value = 0;
      } else {
        rippleTime += dt;
      }
      material.uniforms.uRippleTime.value = rippleTime;
      if (animateGrain && dt > 0) {
        seed = (seed + 0.6180339887) % 1;
      }
      material.uniforms.uSeed.value = seed;
      material.uniforms.uTint.value.setRGB(tintColor[0], tintColor[1], tintColor[2]);
      material.uniforms.uRaysColor.value.setRGB(raysColor[0], raysColor[1], raysColor[2]);
      material.uniforms.uTime.value = time;
      material.uniforms.uAspect.value = aspect;
      material.uniforms.uAnimateGrain.value = animateGrain ? 1 : 0;
      material.uniforms.uWhite.value = white;
      material.uniforms.uPaper.value.setRGB(paperColor[0], paperColor[1], paperColor[2]);
    },
    readUniforms: () => ({ ...current, rippleAt: [...current.rippleAt], raysAt: [...current.raysAt] }),
  };
}