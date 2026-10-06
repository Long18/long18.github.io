/** Cover flight that outlives the page it started on, so the next project can take its place. */
const held: HTMLElement[] = [];

export function flightPending(): boolean {
  return held.length > 0;
}

export function parkFlight(nodes: HTMLElement[]): void {
  held.push(...nodes);
}

/** Drop this flight once the next hero is underneath. A later flight is left alone. */
export function settleFlight(nodes?: HTMLElement[]): void {
  const drop = nodes ?? held.slice();
  drop.forEach((el) => {
    const index = held.indexOf(el);
    if (index >= 0) held.splice(index, 1);
    el.remove();
  });
}

/** Longest the page stays locked if the next hero never reports loaded. */
const LOCK_LIMIT_MS = 6000;
let lockTimer: number | undefined;

/** Clicks, keys and scroll do nothing while the next project opens. */
export function lockInput(): void {
  const root = document.documentElement;
  root.classList.add('is-switching');
  root.setAttribute('aria-busy', 'true');
  document.body.inert = true;
  window.clearTimeout(lockTimer);
  lockTimer = window.setTimeout(unlockInput, LOCK_LIMIT_MS);
}

export function unlockInput(): void {
  window.clearTimeout(lockTimer);
  const root = document.documentElement;
  root.classList.remove('is-switching');
  root.removeAttribute('aria-busy');
  document.body.inert = false;
}

/** Calls `done` once the hero picture or video can be shown (or failed). */
export function whenHeroReady(hero: HTMLElement, done: () => void): void {
  const media = hero.querySelector<HTMLImageElement | HTMLVideoElement>('img, video');
  if (!media) return done();
  if (media instanceof HTMLImageElement) {
    if (media.complete) return done();
    media.addEventListener('load', done, { once: true });
    media.addEventListener('error', done, { once: true });
    return;
  }
  if (media.readyState >= 2 || media.preload === 'none') return done();
  media.addEventListener('loadeddata', done, { once: true });
  media.addEventListener('error', done, { once: true });
}
