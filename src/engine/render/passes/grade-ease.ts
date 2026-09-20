import { GRADE_EASE_SEC, GRADE_HOLD_EASE_SEC } from '../grade-config';

export type GradeUniforms = {
  exposure: number;
  contrast: number;
  tint: number;
  vignette: number;
  grain: number;
  paper: number;
};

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

export function easeGradeToward(
  current: GradeUniforms,
  target: GradeUniforms,
  dt: number,
  holdActive: boolean,
): GradeUniforms {
  return {
    exposure: easeGradeValue(current.exposure, target.exposure, dt, holdActive),
    contrast: easeGradeValue(current.contrast, target.contrast, dt, holdActive),
    tint: easeGradeValue(current.tint, target.tint, dt, holdActive),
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
  return (
    Math.abs(current.exposure - target.exposure) < epsilon &&
    Math.abs(current.contrast - target.contrast) < epsilon &&
    Math.abs(current.tint - target.tint) < epsilon &&
    Math.abs(current.vignette - target.vignette) < epsilon
  );
}