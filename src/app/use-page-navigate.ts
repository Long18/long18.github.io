import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

import { runTransition } from './page-transition';

/** Router navigation wrapped in a View Transition; instant under reduced motion. */
export function usePageNavigate() {
  const navigate = useNavigate();
  return (href: string, cover?: HTMLElement | null) =>
    runTransition(
      () => {
        flushSync(() => navigate(href));
        if (!href.includes('#')) window.scrollTo(0, 0); // inside the transition, so the new page is captured from its top
      },
      document,
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      cover,
    );
}
