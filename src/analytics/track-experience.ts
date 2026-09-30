import type { EngineStore } from '../store/engine-store';
import { trackEvent } from './track';

export function attachExperienceTracking(store: EngineStore): () => void {
  let prevStageId = store.getState().snapshot.stageId;
  trackEvent({
    event_name: 'stage_entered',
    properties: { stage: prevStageId },
  });
  let prevStrokeAccepted = false;
  let wasJumping = false;

  return store.subscribe((state) => {
    const snap = state.snapshot;
    const stageId = snap.stageId;

    if (prevStageId !== stageId) {
      if (prevStageId !== undefined) {
        trackEvent({
          event_name: 'stage_entered',
          properties: { stage: stageId },
        });
      }
      prevStageId = stageId;
    }

    if (snap.phase === 'jumping') {
      wasJumping = true;
    } else if (wasJumping && snap.phase === 'running') {
      wasJumping = false;
      trackEvent({
        event_name: 'stage_jumped',
        properties: { target_key: stageId, stage: stageId },
      });
    }

    const gate = snap.gate;
    const opening = snap.stageIndex === 0;
    const strokeAccepted = gate?.strokeAccepted ?? false;
    if (opening && !prevStrokeAccepted && strokeAccepted) {
      trackEvent({ event_name: 'gate_passed' });
    }
    prevStrokeAccepted = strokeAccepted;
  });
}