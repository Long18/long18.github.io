/**
 * Full page loads (plain pages link with plain anchors): Chrome's cross-document transition has no shared element
 * until we name the clicked card's cover on the old page; the project page's hero carries the name in CSS.
 */
export function installPageSwap(): () => void {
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
