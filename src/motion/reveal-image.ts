import { gsap } from 'gsap';
import { ease } from './ease';
import { prefersReducedMotion } from './reduced';

export interface RevealImageOptions {
  duration?: number;
  delay?: number;
  /** Edge the image opens from. */
  from?: 'bottom' | 'top' | 'left' | 'right';
  /** Starting zoom that settles to 1; pass 1 for text. */
  settle?: number;
}

const CLOSED = {
  bottom: 'inset(100% 0% 0% 0%)',
  top: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
} as const;

/** Opens `el` with a clip-path inset while it settles from a slight zoom. Returns a cleanup. */
export function revealImage(el: HTMLElement, options: RevealImageOptions = {}): () => void {
  if (prefersReducedMotion()) return () => {};
  const { duration = 1.1, delay = 0, from = 'bottom', settle = 1.12 } = options;
  const tween = gsap.fromTo(
    el,
    { clipPath: CLOSED[from], scale: settle },
    { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration, delay, ease: ease('expo'), clearProps: 'clipPath,scale' },
  );
  return () => {
    tween.kill();
    gsap.set(el, { clearProps: 'clipPath,scale' });
  };
}
