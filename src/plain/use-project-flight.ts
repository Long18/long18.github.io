import { useEffect } from 'react';

import { usePageNavigate } from '../app/use-page-navigate';

const DETAIL = /^(?:\/vi)?\/projects\/[^/]+\/?$/;

/** True for a project page (`/projects/<slug>/`, either locale), false for the list and everything else. */
export function isProjectDetailPath(pathname: string): boolean {
  return DETAIL.test(pathname);
}

/** The picture of the card a link belongs to: the shared element that flies to the project's hero (`.frame`, or `data-cover` on a card that has no frame, like the card floor's). */
function coverOf(anchor: Element): HTMLElement | null {
  const card = anchor.closest('article, li');
  return card?.querySelector<HTMLElement>('[data-cover], .frame') ?? anchor.querySelector<HTMLElement>('.frame');
}

/**
 * Opening a project from any plain page (the list, About, ...) is a router navigation inside a View Transition,
 * so the clicked card's picture flies to the project hero instead of a hard page load.
 */
export function useProjectFlight(): void {
  const go = usePageNavigate();
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target || anchor.origin !== window.location.origin || !isProjectDetailPath(anchor.pathname)) return;
      event.preventDefault();
      go(`${anchor.pathname}${anchor.search}${anchor.hash}`, coverOf(anchor));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  });
}
