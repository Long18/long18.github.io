import { useEffect } from 'react';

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
    const arriving = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          arriving.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      arriving.observe(el);
    });
    return () => arriving.disconnect();
  }, []);
}
