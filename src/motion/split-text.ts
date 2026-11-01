import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ease, registerEases } from './ease';
import { prefersReducedMotion } from './reduced';

export interface RevealLinesOptions {
  /** Seconds between lines. */
  stagger?: number;
  duration?: number;
  delay?: number;
  /** `up` rises from below a mask, `down` drops from above. */
  from?: 'up' | 'down';
}

/** Reveals each line of `el` through a mask. Returns a cleanup that kills the tween and restores the markup. */
export function revealLines(el: HTMLElement, options: RevealLinesOptions = {}): () => void {
  if (prefersReducedMotion()) return () => {};
  const { stagger = 0.12, duration = 0.9, delay = 0, from = 'up' } = options;
  registerEases();
  gsap.registerPlugin(SplitText);
  let tween: gsap.core.Tween | undefined;
  const split = SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit(self) {
      tween?.kill();
      tween = gsap.from(self.lines, {
        yPercent: from === 'up' ? 110 : -110,
        duration,
        delay,
        stagger,
        ease: ease('expo'),
      });
      return tween;
    },
  });
  return () => {
    tween?.kill();
    split.revert();
  };
}
