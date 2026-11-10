/** Longest a page change waits for the new hero picture before it shows the page anyway. */
const HERO_WAIT_MS = 1500;

/** Resolves once the new project page's hero picture (or video poster) can be drawn, or after `HERO_WAIT_MS`. */
export function heroReady(root: ParentNode = document, timeoutMs = HERO_WAIT_MS): Promise<void> {
  const media = root.querySelector<HTMLImageElement | HTMLVideoElement>('.project__hero img, .project__hero video');
  if (!media) return Promise.resolve();
  const image = 'complete' in media;
  const loaded = image ? media.complete : media.readyState >= 2 || media.preload === 'none';
  if (loaded) return Promise.resolve();
  const event = image ? 'load' : 'loadeddata';
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, timeoutMs);
    media.addEventListener(event, done, { once: true });
    media.addEventListener('error', done, { once: true });
  });
}
