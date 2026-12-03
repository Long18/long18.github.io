import { useSyncExternalStore } from 'react';

/**
 * Stage 5 arrivals: the Explorer panel calls `arriveAtExplore()` each time it mounts (the stage was reached), and the
 * card floor reels once per arrival. Plain module state like `explore-mode.ts`, so the engine never imports the store.
 */
let count = 0;
const listeners = new Set<() => void>();

export function arriveAtExplore(): void {
  count += 1;
  listeners.forEach((listener) => listener());
}

export const exploreArrivalCount = (): number => count;

export function subscribeExploreArrivals(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The arrival count as React state: a change re-renders the floor, which then reels. Server render reads 0. */
export const useExploreArrivals = (): number => useSyncExternalStore(subscribeExploreArrivals, exploreArrivalCount, () => 0);
