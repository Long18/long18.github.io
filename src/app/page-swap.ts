/**
 * Full page loads (plain pages link with plain anchors): Chrome's cross-document transition has no shared element
 * until we name the clicked card's cover on the old page; the project page's hero carries the name in CSS.
 */

/** Detects support for cross-document View Transitions (pageswap/pagereveal events and @view-transition navigation). */
export function supportsCrossDocumentViewTransitions(): boolean {
  // Check for the pageswap event and the CSS @view-transition at-rule with navigation descriptor
  // Chrome 125+ and Edge 125+ support this. Safari and Firefox do not yet support cross-document VT.
  if (typeof window === 'undefined') return false;
  // The pageswap event constructor existing is a good indicator
  if (!('PageSwapEvent' in window)) return false;
  // Also check for the CSS at-rule support via a heuristic: if the browser supports
  // document.startViewTransition but not pageswap, it's same-document only (Safari 18+)
  if (!('startViewTransition' in document)) return false;
  return true;
}

/** Applies a fallback class to the document when cross-document View Transitions are not supported. */
export function applyCrossDocumentVTFallback(): void {
  if (typeof document === 'undefined') return;
  if (!supportsCrossDocumentViewTransitions()) {
    document.documentElement.classList.add('no-cross-doc-vt');
  }
}

export function installPageSwap(): () => void {
  // Only install the pageswap listener if cross-document View Transitions are supported
  if (!supportsCrossDocumentViewTransitions()) return () => {};

  const onSwap = (event: Event) => {
    const url = (event as Event & { activation?: { entry?: { url?: string } } }).activation?.entry?.url;
    if (!url) return;
    const path = new URL(url).pathname;
    const link = [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].find(
      (anchor) => anchor.pathname === path && anchor.querySelector('.frame'),
    );
    const cover = link?.querySelector<HTMLElement>('.frame');
    if (!cover) return;
    document.querySelector<HTMLElement>('.project__hero')?.style.setProperty('view-transition-name', 'none');
    cover.style.setProperty('view-transition-name', 'project-cover');
  };
  window.addEventListener('pageswap', onSwap);
  return () => window.removeEventListener('pageswap', onSwap);
}
