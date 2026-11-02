import { gsap } from 'gsap';
import { ease } from './ease';
import { prefersReducedMotion } from './reduced';

export interface PointerFollower {
  move(x: number, y: number): void;
  stop(): void;
}

/** Moves `el` after the pointer with a short expo lag (auge's cursor chip: quickTo 0.35 s). Under reduced motion it jumps. */
export function followPointer(el: HTMLElement, offset = { x: 16, y: 16 }): PointerFollower {
  if (prefersReducedMotion()) {
    return {
      move: (x, y) => {
        el.style.transform = `translate(${x + offset.x}px, ${y + offset.y}px)`;
      },
      stop: () => {},
    };
  }
  const toX = gsap.quickTo(el, 'x', { duration: 0.35, ease: ease('expo') });
  const toY = gsap.quickTo(el, 'y', { duration: 0.35, ease: ease('expo') });
  return {
    move: (x, y) => {
      toX(x + offset.x);
      toY(y + offset.y);
    },
    stop: () => {
      gsap.killTweensOf(el);
    },
  };
}
