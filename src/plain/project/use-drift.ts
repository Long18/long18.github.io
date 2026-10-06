import { useEffect } from 'react';

import { driftOffset, reducedMotion } from './media-steps';

/** Figures with data-speed drift against the scroll (Port galleries.md §3). */
export function useDrift() {
  useEffect(() => {
    const drifting = [...document.querySelectorAll<HTMLElement>('[data-speed]')];
    if (!drifting.length || reducedMotion()) return;
    const narrow = window.matchMedia('(max-width: 48rem)');
    let centres: number[] = [];
    let frame = 0;
    const paint = () => {
      frame = 0;
      const middle = scrollY + innerHeight / 2;
      drifting.forEach((el, i) => {
        const distance = centres[i] - middle;
        if (Math.abs(distance) > innerHeight * 1.5) return;
        el.style.transform = `translate3d(0, ${driftOffset(distance, el.dataset.speed, narrow.matches).toFixed(1)}px, 0)`;
      });
    };
    const remeasure = () => {
      drifting.forEach((el) => (el.style.transform = ''));
      centres = drifting.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + scrollY + box.height / 2;
      });
      paint();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', remeasure);
    addEventListener('load', remeasure);
    remeasure();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', remeasure);
      removeEventListener('load', remeasure);
      drifting.forEach((el) => (el.style.transform = ''));
    };
  }, []);
}
