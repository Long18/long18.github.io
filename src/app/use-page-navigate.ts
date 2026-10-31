import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

import { runTransition } from './page-transition';

/** Router navigation wrapped in a View Transition; instant under reduced motion. */
export function usePageNavigate() {
  const navigate = useNavigate();
  return (href: string, cover?: HTMLElement | null) =>
    runTransition(
      () => flushSync(() => navigate(href)),
      document,
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      cover,
    );
}
