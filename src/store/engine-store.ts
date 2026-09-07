import { createStore, type StoreApi } from 'zustand/vanilla';

import type { Engine, EngineIntent, EngineSnapshot } from '../engine/core/engine/engine';

type EngineStoreState = {
  snapshot: EngineSnapshot;
};

export type EngineStore = StoreApi<EngineStoreState> & {
  dispatch: (intent: EngineIntent) => void;
  destroy: () => void;
};

export function createEngineStore(engine: Engine): EngineStore {
  const store = createStore<EngineStoreState>(() => ({
    snapshot: engine.getSnapshot(),
  }));

  const unsubscribe = engine.subscribe((snapshot) => {
    store.setState({ snapshot });
  });

  const dispatch = (intent: EngineIntent): void => {
    engine.dispatch(intent);
  };

  const destroy = (): void => {
    unsubscribe();
  };

  return Object.assign(store, { dispatch, destroy });
}