/** Port `prototypes/shared/stage-scroll.js` input rates (viewport-height units). */

export const WHEEL_CLAMP_PX = 500;
export const VH_PER_WHEEL = 0.048;
export const VH_PER_TOUCH_PX = 0.11;

export const VH_PER_KEY = {
  ArrowDown: 8,
  ArrowUp: -8,
  PageDown: 35,
  PageUp: -35,
  ' ': 35,
  End: 1e4,
  Home: -1e4,
} as const;

export function wheelDeltaVh(deltaY: number): number {
  const clamped = Math.min(Math.max(deltaY, -WHEEL_CLAMP_PX), WHEEL_CLAMP_PX);
  return clamped * VH_PER_WHEEL;
}

export function touchDeltaVh(deltaPx: number): number {
  return deltaPx * VH_PER_TOUCH_PX;
}

export function keyDeltaVh(key: string, shiftKey: boolean): number | null {
  if (key === ' ' && shiftKey) return VH_PER_KEY.PageUp;
  const direct = VH_PER_KEY[key as keyof typeof VH_PER_KEY];
  return direct === undefined ? null : direct;
}