/** Grade easing toward the target look (s). */
export const GRADE_EASE_SEC = 0.25;

/** Faster easing while the hold button is active (s). */
export const GRADE_HOLD_EASE_SEC = 0.05;

/** Prototype neutral look (10-scene LOOK). */
export const NEUTRAL_GRADE = {
  exposure: 1,
  contrast: 1,
  saturation: 1,
  tintAmount: 0,
  ripple: 0,
  rippleAt: [0.5, 0.5] as const,
  rippleWidth: 0.35,
  rays: 0,
  raysAt: [0.5, 1.1] as const,
  vignette: 0.18,
  grain: 0.045,
  zoom: 1,
  paper: 0,
} as const;

/** Stage-writable look target; `tint` is resolved to RGB in the render path. */
export type GradeLook = {
  exposure: number;
  contrast: number;
  saturation: number;
  tintAmount: number;
  ripple: number;
  rippleAt: [number, number];
  rippleWidth: number;
  rays: number;
  raysAt: [number, number];
  grain: number;
  vignette: number;
  zoom: number;
  paper: number;
};

export function neutralGradeLook(): GradeLook {
  const n = NEUTRAL_GRADE;
  return {
    exposure: n.exposure,
    contrast: n.contrast,
    saturation: n.saturation,
    tintAmount: n.tintAmount,
    ripple: n.ripple,
    rippleAt: [...n.rippleAt],
    rippleWidth: n.rippleWidth,
    rays: n.rays,
    raysAt: [...n.raysAt],
    grain: n.grain,
    vignette: n.vignette,
    zoom: n.zoom,
    paper: n.paper,
  };
}