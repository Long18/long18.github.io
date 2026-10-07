import {
  buildSnapshot,
  type ContentSnapshot,
} from '../../content/snapshot/build-snapshot';
import { snapshotFixture } from '../../content/snapshot/fixture';
import { createExploreView } from './explore';
import { createPlayerView } from './player';
import { createPressStartView } from './press-start';
import { createShippedView } from './shipped';
import { createStackView } from './stack';
import {
  stageDataExplore,
  stageDataShipped,
  stageDataStack,
  stageDataTimeline,
} from './stage-data';
import { createTimelineView } from './timeline';
import type { StageContext } from './stage-context';
import type { StageView } from './stage-view';

export const stageViewFactories: Record<
  string,
  (snapshot: ContentSnapshot) => StageView<StageContext>
> = {
  'press-start': () => createPressStartView(),
  player: () => createPlayerView(),
  shipped: (snapshot) => createShippedView(stageDataShipped(snapshot)),
  stack: (snapshot) => createStackView(stageDataStack(snapshot)),
  timeline: (snapshot) => createTimelineView(stageDataTimeline(snapshot)),
  explore: (snapshot) => createExploreView(stageDataExplore(snapshot)),
};

let boundSnapshot: ContentSnapshot | null = null;

export function bindStageSnapshot(snapshot: ContentSnapshot): void {
  boundSnapshot = snapshot;
  resetStageViewCache();
}

const viewCache = new Map<string, StageView<StageContext>>();

export function viewFor(stageId: string): StageView<StageContext> | undefined {
  const cached = viewCache.get(stageId);
  if (cached) return cached;
  const snapshot = boundSnapshot ?? buildSnapshot(snapshotFixture, 'en');
  const factory = stageViewFactories[stageId];
  if (!factory) return undefined;
  const view = factory(snapshot);
  viewCache.set(stageId, view);
  return view;
}

/** Test-only: clear cached views between cases. */
export function resetStageViewCache(): void {
  viewCache.clear();
}