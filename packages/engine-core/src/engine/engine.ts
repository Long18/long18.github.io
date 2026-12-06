import { createLoadingDisplay } from '@long18/engine-core/loading/loading-display';
import { createQualityStepper } from '@long18/engine-core/quality/quality-stepper';
import { createScroll } from '@long18/engine-core/scroll/scroll';
import { createTimeline } from '@long18/engine-core/timeline/timeline';
import { composeEngineSnapshot } from '@long18/engine-core/engine/compose-snapshot';
import { dispatchIntent, type IntentHandlers } from '@long18/engine-core/engine/dispatch-intent';
import { createEngineIntents } from '@long18/engine-core/engine/engine-intents';
import {
  beginAdvance,
  tickHandover,
  type HandoverMachine,
} from '@long18/engine-core/engine/handover-runtime';
import { createIdleHintCue, SCENE_MOVE_EPS } from '@long18/engine-core/engine/idle-hint-cue';
import {
  applyClamp,
  tickRunningFrame,
  type GateAdvanceState,
} from '@long18/engine-core/engine/stage-advance';
import {
  freezeSnapshot,
  snapshotChanged,
  type EngineSnapshot,
} from '@long18/engine-core/engine/snapshot';

import type { CreateEngineOptions, Engine } from '@long18/engine-core/engine/engine-types';

export type { CreateEngineOptions, Engine } from './engine-types';

export function createEngine(options: CreateEngineOptions): Engine {
  const { segments, reducedMotion, loading } = options;
  const scroll = createScroll();
  const timeline = createTimeline(segments, { narrow: options.narrow });
  const quality = createQualityStepper({ initial: options.initialQualityTier ?? 'high' });
  const idleHint = createIdleHintCue();

  let paused = false;
  let soundOn = false;
  let audioOff = false;
  let gateHolding = false;

  const gate: GateAdvanceState = {
    hold: null,
    stroke: null,
    strokeChime: false,
    gateShown: false,
    clickPending: false,
  };

  const machine: HandoverMachine = {
    active: null,
    cover: null,
    from: 0,
    to: 0,
    t: 0,
    swapped: false,
    jumpTargetIndex: null,
    pendingJumpIndex: null,
    advancing: null,
  };

  let cachedSnapshot: EngineSnapshot | null = null;
  const listeners = new Set<(snapshot: EngineSnapshot) => void>();

  const syncTimeline = (position: number): void => {
    timeline.setPosition(position);
  };

  const loadingDisplay = createLoadingDisplay(loading, segments.map((s) => s.id));

  const snapshotCtx = () => ({
    loading: loadingDisplay,
    scroll,
    timeline,
    quality,
    segments,
    gate,
    machine,
    gateHolding,
    soundOn,
    audioOff,
    idleHint,
  });

  const publish = (): void => {
    const next = freezeSnapshot(composeEngineSnapshot(snapshotCtx()));
    if (!snapshotChanged(cachedSnapshot, next)) return;
    cachedSnapshot = next;
    for (const listener of listeners) listener(cachedSnapshot);
  };

  const handoverRt = () => ({
    segments,
    reducedMotion,
    scroll,
    timeline,
    machine,
    gate,
    syncTimeline,
    publish,
    clearGateHolding: () => { gateHolding = false; },
  });

  const advanceGate = (): void => beginAdvance(handoverRt(), 'gate');

  let clampedIndex = 0;
  applyClamp(scroll, timeline, 0, segments);
  syncTimeline(0);
  loadingDisplay.tick(0, segments[0]?.id ?? '');
  cachedSnapshot = freezeSnapshot(composeEngineSnapshot(snapshotCtx()));

  const step = (dt: number): void => {
    if (paused || dt <= 0) return;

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

    clampedIndex = tickRunningFrame({
      scroll,
      timeline,
      segments,
      gate,
      clampedIndex,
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
    setGateHolding: (holding) => {
      gateHolding = holding;
    },
    setSoundOn: (on) => {
      soundOn = on;
    },
    setAudioOff: (on) => {
      audioOff = on;
    },
    publish,
  });

  const handlers: IntentHandlers = {
    ...intents,
    pause: () => {
      paused = true;
    },
    resume: () => {
      paused = false;
    },
  };

  return {
    ...intents,
    ...handlers,
    dispatch: (intent) => dispatchIntent(intent, handlers),
    step,
    getSnapshot: () =>
      cachedSnapshot ?? freezeSnapshot(composeEngineSnapshot(snapshotCtx())),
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
} from '@long18/engine-core/engine/snapshot';