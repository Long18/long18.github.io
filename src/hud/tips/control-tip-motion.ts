export const CONTROL_TIP_KEYFRAMES_ID = 'hud-control-tip-keyframes';

export function controlTipMotionClass(reducedMotion: boolean): string {
  return reducedMotion
    ? ''
    : 'motion-safe:animate-[hud-control-tip-in_var(--duration-slow)_var(--ease-out)_forwards] motion-safe:opacity-0';
}