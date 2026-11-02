import { useEffect } from 'react';

import { revealImage } from '../../motion';
import { reducedMotion } from './media-steps';

/**
 * Elements with data-arrive fade up as they enter the viewport (Port galleries.md §4).
 * CSS hides them from first paint when scripting is on; this adds `is-in`, as Port's plain.js does.
 */
export function useArrival() {
  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>('[data-arrive]')];
    // Reduced motion: CSS already shows them. No observer: show them rather than leave them hidden.
    if (reducedMotion() || typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const stops: Array<() => void> = [];
    const arriving = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          // A figure's picture also opens like a mask while the figure fades up.
          const media = entry.target.matches('.figure') ? entry.target.querySelector<HTMLElement>('img, video') : null;
          if (media) stops.push(revealImage(media, { duration: 1 }));
          arriving.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      arriving.observe(el);
    });
    return () => {
      arriving.disconnect();
      stops.forEach((stop) => stop());
    };
  }, []);
}
