import { GRADE_EASE_SEC, GRADE_HOLD_EASE_SEC, type GradeLook } from '../grade-config';

export type GradeUniforms = {
  exposure: number;
  contrast: number;
  saturation: number;
  tintAmount: number;
  ripple: number;
  rippleAt: [number, number];
  rippleWidth: number;
  rays: number;
  raysAt: [number, number];
  vignette: number;
  grain: number;
  paper: number;
};

export const GRADE_UNIFORM_KEYS = [
  'exposure',
  'contrast',
  'saturation',
  'tintAmount',
  'ripple',
  'rippleAt',
  'rippleWidth',
  'rays',
  'raysAt',
  'vignette',
  'grain',
  'paper',
] as const satisfies readonly (keyof GradeUniforms)[];

export function gradeUniformsFromLook(look: GradeLook): GradeUniforms {
  return {
    exposure: look.exposure,
    contrast: look.contrast,
    saturation: look.saturation,
    tintAmount: look.tintAmount,
    ripple: look.ripple,
    rippleAt: [look.rippleAt[0], look.rippleAt[1]],
    rippleWidth: look.rippleWidth,
    rays: look.rays,
    raysAt: [look.raysAt[0], look.raysAt[1]],
    vignette: look.vignette,
    grain: look.grain,
    paper: look.paper,
  };
}

export function easeGradeValue(
  current: number,
  target: number,
  dt: number,
  holdActive: boolean,
): number {
  if (dt <= 0) return target;
  const tau = holdActive ? GRADE_HOLD_EASE_SEC : GRADE_EASE_SEC;
  if (tau <= 0) return target;
  const k = 1 - Math.exp(-dt / tau);
  return current + (target - current) * k;
}

function easePair(
  current: [number, number],
  target: [number, number],
  dt: number,
  holdActive: boolean,
): [number, number] {
  return [
    easeGradeValue(current[0], target[0], dt, holdActive),
    easeGradeValue(current[1], target[1], dt, holdActive),
  ];
}

export function easeGradeToward(
  current: GradeUniforms,
  target: GradeUniforms,
  dt: number,
  holdActive: boolean,
): GradeUniforms {
  return {
    exposure: easeGradeValue(current.exposure, target.exposure, dt, holdActive),
    contrast: easeGradeValue(current.contrast, target.contrast, dt, holdActive),
    saturation: easeGradeValue(current.saturation, target.saturation, dt, holdActive),
    tintAmount: easeGradeValue(current.tintAmount, target.tintAmount, dt, holdActive),
    ripple: easeGradeValue(current.ripple, target.ripple, dt, holdActive),
    rippleAt: easePair(current.rippleAt, target.rippleAt, dt, holdActive),
    rippleWidth: easeGradeValue(current.rippleWidth, target.rippleWidth, dt, holdActive),
    rays: easeGradeValue(current.rays, target.rays, dt, holdActive),
    raysAt: easePair(current.raysAt, target.raysAt, dt, holdActive),
    vignette: easeGradeValue(current.vignette, target.vignette, dt, holdActive),
    grain: easeGradeValue(current.grain, target.grain, dt, holdActive),
    paper: easeGradeValue(current.paper, target.paper, dt, holdActive),
  };
}

export function gradeReachedTarget(
  current: GradeUniforms,
  target: GradeUniforms,
  epsilon = 0.001,
): boolean {
  return GRADE_UNIFORM_KEYS.every((key) => {
    if (key === 'rippleAt' || key === 'raysAt') {
      const c = current[key];
      const t = target[key];
      return (
        Math.abs(c[0] - t[0]) < epsilon && Math.abs(c[1] - t[1]) < epsilon
      );
    }
    return Math.abs(current[key] - target[key]) < epsilon;
  });
}