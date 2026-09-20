/** Grade easing toward the target look (s). */
export const GRADE_EASE_SEC = 0.25;

/** Faster easing while the hold button is active (s). */
export const GRADE_HOLD_EASE_SEC = 0.05;

export const NEUTRAL_GRADE = {
  exposure: 1,
  contrast: 1,
  tint: 0,
  vignette: 0.12,
  grain: 0.035,
} as const;