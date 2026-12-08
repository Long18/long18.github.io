export type ExploreMode = 'cards' | 'map';

/**
 * Which Stage 5 view shows: the card floor (default) or the 3D town map, chosen in the stage bar's Cards / Map switch. Plain module
 * state with no React, like `exploreOpenPinRef`: the world set reads it (it hides the town under the cards), and
 * `useExploreMode` lets the stage and its toggle follow it.
 */
export const exploreMode = { current: 'cards' as ExploreMode };

const listeners = new Set<() => void>();

export function setExploreMode(next: ExploreMode): void {
  if (exploreMode.current === next) return;
  exploreMode.current = next;
  listeners.forEach((listener) => listener());
}

export function subscribeExploreMode(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
