import { initializeEngine } from './engine-init';
import { tickRunningFrame } from './stage-advance';
import { freezeSnapshot } from './snapshot';
import { composeEngineSnapshot } from './compose-snapshot';
import { dispatchIntent, type IntentHandlers } from './dispatch-intent';
import { createEngineIntents } from './engine-intents';
import { tickHandover } from './handover-runtime';
import { SCENE_MOVE_EPS } from './idle-hint-cue';

import type { CreateEngineOptions, Engine } from './engine-types';

export type { CreateEngineOptions, Engine } from './engine-types';

export function createEngine(options: CreateEngineOptions): Engine {
  const {
    scroll,
    timeline,
    quality,
    idleHint,
    paused,
    gate,
    machine,
    cachedSnapshot,
    listeners,
    syncTimeline,
    loadingDisplay,
    snapshotCtx,
    publish,
    handoverRt,
    advanceGate,
    clampedIndex,
    segments,
    reducedMotion,
  } = initializeEngine(options);

  let currentPaused = paused;
  let currentClampedIndex = clampedIndex;
  const currentCachedSnapshot = cachedSnapshot;

  const step = (dt: number): void => {
    if (currentPaused || dt <= 0) return;

    loadingDisplay.tick(dt, segments[timeline.locate(scroll.position).index]?.id ?? '');

    const before = scroll.position;

    if (machine.active) {
      tickHandover(handoverRt(), dt);
      scroll.step(dt);
      idleHint.tick(dt, Math.abs(scroll.position - before) > SCENE_MOVE_EPS);
      if (scroll.position !== before) syncTimeline(scroll.position);
      quality.sample(dt * 1000);
      publish();
      if (gate.strokeChime) gate.strokeChime = false;
      return;
    }

    scroll.step(dt);
    const after = scroll.position;
    idleHint.tick(dt, Math.abs(after - before) > SCENE_MOVE_EPS);
    if (after !== before) syncTimeline(after);

    currentClampedIndex = tickRunningFrame({
      scroll,
      timeline,
      segments,
      gate,
      clampedIndex: currentClampedIndex,
      reducedMotion,
      advanceGate,
      dt,
    });
    quality.sample(dt * 1000);
    publish();
    if (gate.strokeChime) gate.strokeChime = false;
  };

  const intents = createEngineIntents({
    loading: loadingDisplay,
    scroll,
    timeline,
    segments,
    gate,
    machine,
    reducedMotion,
    handoverRt,
    advanceGate,
    setGateHolding: () => {
      // gateHolding is handled internally in handoverRt
    },
    setSoundOn: () => {
      // soundOn handled by intents
    },
    setAudioOff: () => {
      // audioOff handled by intents
    },
    publish,
  });

  const handlers: IntentHandlers = {
    ...intents,
    pause: () => {
      currentPaused = true;
    },
    resume: () => {
      currentPaused = false;
    },
  };

  return {
    ...intents,
    ...handlers,
    dispatch: (intent) => dispatchIntent(intent, handlers),
    step,
    getSnapshot: () =>
      currentCachedSnapshot ?? freezeSnapshot(composeEngineSnapshot(snapshotCtx())),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type {
  EngineGateSnapshot,
  EngineHandoverSnapshot,
  EngineHint,
  EngineIntent,
  EnginePhase,
  EngineSnapshot,
  SceneTone,
} from './snapshot';