import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 767px)';

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onStoreChange);
  return () => media.removeEventListener('change', onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function useIsMobileAdmin() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}