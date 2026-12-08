import { trackEvent } from '../analytics/track';

// The experience writes these on every store update; plain numbers so the frame loop allocates nothing.
let exitStage: string | null = null;
let exitProgress = 0;

/** Stage on screen and how far through it (0–1), or null outside the running experience. */
export function setExitStage(stage: string | null, progress: number): void {
  exitStage = stage;
  exitProgress = progress;
}

/**
 * page_left each time the page is hidden (tab switch, close, app switch): where the visitor stopped.
 * The experience reports its stage and progress; a plain page reports how far down it was scrolled.
 * Listens in the capture phase on `window`, so the event is queued before the trackers flush on the same hide.
 */
export function attachExitTracking(win: Window): () => void {
  const onVisibility = () => {
    if (win.document.visibilityState !== 'hidden') return;
    const max = win.document.documentElement.scrollHeight - win.innerHeight;
    trackEvent({
      event_name: 'page_left',
      event_category: 'navigation',
      properties: exitStage
        ? { stage: exitStage, stage_progress: Math.round(exitProgress * 100) }
        : { scroll_pct: max > 0 ? Math.min(100, Math.round((win.scrollY / max) * 100)) : 100 },
    });
  };
  win.addEventListener('visibilitychange', onVisibility, true);
  return () => win.removeEventListener('visibilitychange', onVisibility, true);
}
