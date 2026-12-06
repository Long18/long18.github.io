import type { LoadingState } from '@long18/engine-core/loading/loading-state';
import type { QualityTier } from '@long18/engine-core/quality/quality-manager';
import type { Segment } from '@long18/engine-core/timeline/timeline';
import type { IntentHandlers } from '@long18/engine-core/engine/dispatch-intent';
import type { EngineIntent, EngineSnapshot } from '@long18/engine-core/engine/snapshot';

export type Engine = IntentHandlers & {
  dispatch: (intent: EngineIntent) => void;
  frameKept: () => void;
  step: (dt: number) => void;
  getSnapshot: () => EngineSnapshot;
  subscribe: (listener: (snapshot: EngineSnapshot) => void) => () => void;
};

export type CreateEngineOptions = {
  segments: Segment[];
  narrow: boolean;
  reducedMotion: boolean;
  loading: LoadingState;
  initialQualityTier?: QualityTier;
};
