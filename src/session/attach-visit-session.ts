import type { Engine } from '../engine/core/engine/engine';
import type { EngineSnapshot } from '../engine/core/engine/snapshot';
import { OPENING_GATE_ID } from '../engine/core/engine/stage-advance';
import { planVisitResume } from './visit-resume-plan';
import {
  readVisitMemory,
  writeVisitMemory,
  type SessionStorageLike,
} from './visit-memory';

export type AttachVisitSessionOpts = {
  engine: Engine;
  stageIds: readonly string[];
  storage: SessionStorageLike;
};

function rememberStage(snap: EngineSnapshot): string | null {
  if (snap.phase === 'loading') return null;
  if (snap.stageId === OPENING_GATE_ID && snap.phase === 'gate') return null;
  return snap.stageId;
}

export function attachVisitSession(opts: AttachVisitSessionOpts): () => void {
  const { engine, stageIds, storage } = opts;
  const plan = planVisitResume(readVisitMemory(storage), stageIds);
  let resumed = !plan;

  if (plan) {
    engine.dispatch({ type: 'setSound', on: plan.soundOn });
  }

  const tryResume = (snap: EngineSnapshot): void => {
    if (resumed || !plan) return;
    if (snap.phase === 'loading') return;
    resumed = true;
    engine.dispatch({ type: 'jumpTo', stageId: plan.stageId });
  };

  tryResume(engine.getSnapshot());

  let lastStage: string | null = null;
  let lastMuted: boolean | null = null;

  const unsub = engine.subscribe((snap) => {
    tryResume(snap);
    const stageId = rememberStage(snap);
    const muted = !snap.soundOn;
    if (stageId === null) return;
    if (stageId === lastStage && muted === lastMuted) return;
    lastStage = stageId;
    lastMuted = muted;
    writeVisitMemory(storage, { lastStage: stageId, muted });
  });

  return unsub;
}