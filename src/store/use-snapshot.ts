import { useStore } from 'zustand';

import type { EngineSnapshot } from '../engine/core/engine/engine';
import type { EngineStore } from './engine-store';

export function useSnapshot<T>(
  store: EngineStore,
  selector: (snapshot: EngineSnapshot) => T,
): T {
  return useStore(store, (state) => selector(state.snapshot));
}