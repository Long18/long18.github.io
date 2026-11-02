export type ExploreMapOpenDetail = {
  id: string;
  /** The card's thumbnail: it flies to the project page's hero as the shared `project-cover`. */
  cover?: HTMLElement | null;
};

const OPEN = 'portfolio:explore-open';

/** The map card asks to open a project; the explore panel (outside the aria-hidden host) navigates. */
export function emitExploreOpen(detail: ExploreMapOpenDetail): void {
  window.dispatchEvent(new CustomEvent(OPEN, { detail }));
}

export function onExploreOpen(handler: (detail: ExploreMapOpenDetail) => void): () => void {
  const fn = (event: Event) => handler((event as CustomEvent<ExploreMapOpenDetail>).detail);
  window.addEventListener(OPEN, fn);
  return () => window.removeEventListener(OPEN, fn);
}
