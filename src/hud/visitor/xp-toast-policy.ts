export const XP_TOAST_VISIBLE_MS = 2800;

export function xpToastMotionClass(reducedMotion: boolean): string {
  return reducedMotion
    ? 'motion-reduce:translate-y-0 motion-reduce:transition-none'
    : 'transition-[opacity,transform] duration-[var(--duration-base,0.25s)] ease-[var(--ease-out,cubic-bezier(0,0,0.2,1))]';
}

export function scheduleXpToastHide(
  onHide: () => void,
  visibleMs: number,
  _clearTimer: (id: ReturnType<typeof setTimeout>) => void,
  setTimer: (id: ReturnType<typeof setTimeout>) => void,
): void {
  const id = setTimeout(onHide, visibleMs);
  setTimer(id);
}