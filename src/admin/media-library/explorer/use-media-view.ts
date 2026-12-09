import { useState } from 'react';

export type MediaView = 'table' | 'grid';

const STORAGE_KEY = 'admin.media.view';

function readView(): MediaView {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'grid' ? 'grid' : 'table';
  } catch {
    return 'table';
  }
}

/** List or grid, remembered on this device. */
export function useMediaView(): [MediaView, (view: MediaView) => void] {
  const [view, setViewState] = useState<MediaView>(readView);
  const setView = (next: MediaView) => {
    setViewState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable: the choice lasts for this visit only.
    }
  };
  return [view, setView];
}
