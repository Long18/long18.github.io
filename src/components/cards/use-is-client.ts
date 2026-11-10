import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/** False while rendering on the server and during hydration, true in the browser: no effect-driven setState needed. */
export const useIsClient = (): boolean => useSyncExternalStore(noop, () => true, () => false);
