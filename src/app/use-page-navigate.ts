import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

import { heroReady } from './hero-ready';
import { runTransition } from './page-transition';

/** Router navigation wrapped in a View Transition; instant under reduced motion. */
export function usePageNavigate() {
  const navigate = useNavigate();
  return (href: string, cover?: HTMLElement | null) =>
    runTransition(
      async () => {
        flushSync(() => navigate(href));
        // A reused hero (next project) gave up its name for the old state; the new state needs it back.
        document.querySelector<HTMLElement>('.project__hero')?.style.removeProperty('view-transition-name');
        if (!href.includes('#')) window.scrollTo(0, 0); // inside the transition, so the new page is captured from its top
        await heroReady(); // so the cover lands on a drawn hero, not an empty frame
      },
      document,
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      cover,
    );
}
