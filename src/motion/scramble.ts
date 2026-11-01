import { gsap } from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { prefersReducedMotion } from './reduced';

export interface ScrambleOptions {
  duration?: number;
  chars?: string;
}

/** Scrambles `el` into `text`. Returns a cleanup that kills the tween and leaves `text` in place. */
export function scrambleTo(el: HTMLElement, text: string, options: ScrambleOptions = {}): () => void {
  if (prefersReducedMotion()) {
    el.textContent = text;
    return () => {};
  }
  const { duration = 0.8, chars = 'upperCase' } = options;
  gsap.registerPlugin(ScrambleTextPlugin);
  const tween = gsap.to(el, { duration, ease: 'none', scrambleText: { text, chars, speed: 0.6 } });
  return () => {
    tween.kill();
    el.textContent = text;
  };
}
