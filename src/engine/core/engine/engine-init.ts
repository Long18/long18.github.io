import { createLoadingDisplay } from '../loading/loading-display';
import { createQualityStepper } from '../quality/quality-stepper';
import { createScroll } from '../scroll/scroll';
import { createTimeline } from '../timeline/timeline';
import { createIdleHintCue } from './idle-hint-cue';
import {
  applyClamp,
  type GateAdvanceState,
} from './stage-advance';
import { freezeSnapshot } from './snapshot';
import { composeEngineSnapshot } from './compose-snapshot';
import {
  beginAdvance,
  type HandoverMachine,
} from './handover-runtime';

import type { CreateEngineOptions } from './engine-types';

export function initializeEngine(options: CreateEngineOptions) {
  const { segments, reducedMotion, loading } = options;
  const scroll = createScroll();
  const timeline = createTimeline(segments, { narrow: options.narrow });
  const quality = createQualityStepper({ initial: options.initialQualityTier ?? 'high' });
  const idleHint = createIdleHintCue();

  const paused = false;
  const soundOn = false;
  const audioOff = false;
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

  let cachedSnapshot = freezeSnapshot(composeEngineSnapshot({
    loading: createLoadingDisplay(loading, segments.map((s) => s.id)),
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
  }));

  const listeners = new Set<(snapshot: ReturnType<typeof composeEngineSnapshot>) => void>();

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
    if (!cachedSnapshot) {
      cachedSnapshot = next;
      for (const listener of listeners) listener(cachedSnapshot);
      return;
    }
    const changed = Object.keys(next).some(
      (k) => (next as Record<string, unknown>)[k] !== (cachedSnapshot as Record<string, unknown>)[k],
    );
    if (!changed) return;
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

  // Initial clamp and sync
  const clampedIndex = 0;
  applyClamp(scroll, timeline, 0, segments);
  syncTimeline(0);
  loadingDisplay.tick(0, segments[0]?.id ?? '');

  return {
    scroll,
    timeline,
    quality,
    idleHint,
    paused,
    soundOn,
    audioOff,
    gateHolding,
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
  };
}