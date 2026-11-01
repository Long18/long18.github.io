import { useEffect, type RefObject } from 'react';

/** Runs `start` on the element once it mounts and calls the cleanup it returns on unmount. */
export function useReveal<T extends HTMLElement>(
  ref: RefObject<T | null>,
  start: (el: T) => () => void,
  deps: readonly unknown[] = [],
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return start(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `start` is a fresh closure each render; callers pass deps
  }, deps);
}
