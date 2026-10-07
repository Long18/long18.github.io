import type { LoadingState } from '../loading/loading-state';
import type { QualityTier } from '../quality/quality-manager';
import type { Segment } from '../timeline/timeline';
import type { IntentHandlers } from './dispatch-intent';
import type { EngineIntent, EngineSnapshot } from './snapshot';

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
