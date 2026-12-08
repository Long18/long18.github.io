import { trackEvent } from '../analytics/track';
import type { ExperienceSnapshot } from '../engine/core/snapshot';
import { setExitStage } from './attach-exit-tracking';

type SnapshotState = { snapshot: ExperienceSnapshot };
type SnapshotStore = {
  subscribe: (listener: (state: SnapshotState, previous: SnapshotState) => void) => () => void;
};

/**
 * stage_entered, stage_completed and gate_passed from snapshot changes. The listener runs on every store update (each frame),
 * so it only compares fields and allocates nothing unless an event is sent.
 */
export function attachExperienceTracking(store: SnapshotStore): () => void {
  const unsubscribe = store.subscribe(({ snapshot: next }, { snapshot: prev }) => {
    if (next === prev) return;
    setExitStage(next.phase === 'running' ? next.stageId : null, next.localProgress);
    if (next.stageId !== prev.stageId) {
      // Scrolling on to the following stage completes the previous one; a jump completes nothing.
      if (next.stageIndex === prev.stageIndex + 1) {
        trackEvent({
          event_name: 'stage_completed',
          event_category: 'experience',
          properties: { stage: prev.stageId, stage_index: prev.stageIndex },
        });
      }
      trackEvent({
        event_name: 'stage_entered',
        event_category: 'experience',
        properties: { stage: next.stageId, stage_index: next.stageIndex },
      });
    }
    if (prev.phase === 'gate' && next.phase === 'running') {
      trackEvent({ event_name: 'gate_passed', event_category: 'experience', properties: { stage: prev.stageId } });
    }
  });
  return () => {
    unsubscribe();
    setExitStage(null, 0);
  };
}
