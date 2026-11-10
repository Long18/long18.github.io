import { useEffect } from 'react';

import { usePageNavigate } from '../../app/use-page-navigate';

/**
 * The next project opens like any other: its cover is the shared `project-cover` and flies to the new hero inside a
 * View Transition (the same path as the list). This page's own hero gives up the name first, or the transition is skipped.
 */
export function useNextFlight() {
  const go = usePageNavigate();
  useEffect(() => {
    const next = document.querySelector<HTMLAnchorElement>('a.next');
    const cover = next?.querySelector<HTMLElement>('.frame');
    const hero = document.querySelector<HTMLElement>('.project__hero');
    if (!next || !cover) return;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      hero?.style.setProperty('view-transition-name', 'none');
      go(next.getAttribute('href') || next.pathname, cover);
    };
    next.addEventListener('click', onClick);
    return () => next.removeEventListener('click', onClick);
  });
}
