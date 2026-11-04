import { useEffect } from 'react';

import { prefersReducedMotion, revealImage } from '../../motion';

const PICTURES = '.works .card .frame img, .works .card .frame video, .works .show__media img, .works .show__media video';

/** Each card's picture opens like a mask the first time it scrolls into view. Re-run when the layout or filter swaps the cards. */
export function useWorksReveal(layoutKey: string): void {
  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const stops: Array<() => void> = [];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          seen.unobserve(entry.target);
          stops.push(revealImage(entry.target as HTMLElement, { duration: 1 }));
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll<HTMLElement>(PICTURES).forEach((el) => seen.observe(el));
    return () => {
      seen.disconnect();
      stops.forEach((stop) => stop());
    };
  }, [layoutKey]);
}
