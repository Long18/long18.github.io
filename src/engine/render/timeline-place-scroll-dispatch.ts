import type { EngineIntent } from '../core/engine/snapshot';
import type { EngineSnapshot } from '../core/engine/snapshot';
import { viewFor } from '../stages/stage-registry';
import { timelineLocalForPlace } from '../stages/timeline/timeline-place-local';
import type { TimelineStageView } from '../stages/timeline/timeline-view';

function timelineView(): TimelineStageView | undefined {
  const view = viewFor('timeline');
  if (view && 'consumePlaceScroll' in view) return view as TimelineStageView;
  return undefined;
}

export function dispatchTimelinePlaceScroll(
  snapshot: EngineSnapshot,
  entryCount: number,
  dispatch: (intent: EngineIntent) => void,
): void {
  if (snapshot.stageId !== 'timeline') return;
  const view = timelineView();
  if (!view) return;
  const place = view.consumePlaceScroll();
  if (place === null) return;
  const t = timelineLocalForPlace(place, entryCount);
  dispatch({ type: 'scrollToLocal', stageId: 'timeline', t });
}