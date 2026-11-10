import { useSyncExternalStore } from 'react';

import { exploreMode, subscribeExploreMode, type ExploreMode } from './explore-mode';

const read = () => exploreMode.current;

/** The Stage 5 view in use; re-renders when the toggle changes it. */
export const useExploreMode = (): ExploreMode => useSyncExternalStore(subscribeExploreMode, read, read);
