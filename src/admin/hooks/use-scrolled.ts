import { useSyncExternalStore } from 'react';

function subscribe(onStoreChange: () => void) {
  const onScroll = () => onStoreChange();
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}

function getSnapshot(threshold: number) {
  return window.scrollY > threshold;
}

function getServerSnapshot() {
  return false;
}

export function useScrolled(threshold = 8) {
  return useSyncExternalStore(
    subscribe,
    () => getSnapshot(threshold),
    getServerSnapshot,
  );
}