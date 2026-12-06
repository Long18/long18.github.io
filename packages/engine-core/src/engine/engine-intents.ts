import type { LoadingDisplay } from '@long18/engine-core/loading/loading-display';
import type { createScroll } from '@long18/engine-core/scroll/scroll';
import type { createTimeline, Segment } from '@long18/engine-core/timeline/timeline';
import {
  beginAdvance,
  type HandoverMachine,
  type HandoverRuntime,
} from '@long18/engine-core/engine/handover-runtime';
import {
  applyClamp,
  ensureHold,
  ensureStroke,
  maybeAutoAdvance,
  openingGateStrokeAllowed,
  segmentMax,
  type GateAdvanceState,
} from '@long18/engine-core/engine/stage-advance';

type Scroll = ReturnType<typeof createScroll>;
type Timeline = ReturnType<typeof createTimeline>;

export type IntentBindings = {
  loading: LoadingDisplay;
  scroll: Scroll;
  timeline: Timeline;
  segments: Segment[];
  gate: GateAdvanceState;
  machine: HandoverMachine;
  reducedMotion: boolean;
  handoverRt: () => HandoverRuntime;
  advanceGate: () => void;
  setGateHolding: (holding: boolean) => void;
  setSoundOn: (on: boolean) => void;
  setAudioOff: (on: boolean) => void;
  publish: () => void;
};

export function createEngineIntents(bind: IntentBindings) {
  const {
    loading,
    scroll,
    timeline,
    segments,
    gate,
    machine,
    reducedMotion,
    handoverRt,
    advanceGate,
    setGateHolding,
    setSoundOn,
    setAudioOff,
    publish,
  } = bind;

  return {
    scrollBy: (delta: number) => {
      const { index } = timeline.locate(scroll.position);
      const stageId = segments[index]?.id ?? '';
      if (
        machine.active ||
        !loading.bootGateOpen() ||
        loading.stagePinned(stageId)
      ) {
        return;
      }
      scroll.scrollBy(delta);
      publish();
    },
    holdStart: () => {
      setGateHolding(true);
      const { index } = timeline.locate(scroll.position);
      ensureHold(gate, index, segments, reducedMotion, advanceGate)?.press();
      publish();
    },
    holdEnd: () => {
      setGateHolding(false);
      gate.hold?.release();
      publish();
    },
    strokeSample: (x: number, y: number, t: number) => {
      const { index, local } = timeline.locate(scroll.position);
      if (
        machine.active ||
        !loading.bootGateOpen() ||
        !openingGateStrokeAllowed(index, segments, local, gate.gateShown)
      ) {
        return;
      }
      ensureStroke(gate).sample(x, y, t);
      publish();
    },
    strokeEnd: () => {
      const { index, local } = timeline.locate(scroll.position);
      if (!openingGateStrokeAllowed(index, segments, local, gate.gateShown)) {
        gate.stroke?.reset();
        publish();
        return;
      }
      const stroke = ensureStroke(gate);
      const accepted = stroke.end();
      if (accepted) {
        advanceGate();
      }
      publish();
    },
    next: () => {
      gate.clickPending = true;
      const { index, local } = timeline.locate(scroll.position);
      maybeAutoAdvance(
        gate,
        Boolean(machine.active),
        local,
        index,
        segments,
        advanceGate,
      );
      publish();
    },
    jumpTo: (stageId: string) => {
      const targetIndex = segments.findIndex((s) => s.id === stageId);
      if (targetIndex < 0) return;
      if (machine.active) {
        machine.pendingJumpIndex = targetIndex;
        return;
      }
      machine.jumpTargetIndex = targetIndex;
      beginAdvance(handoverRt(), 'jump');
    },
    scrollToLocal: (stageId: string, t: number) => {
      if (machine.active) return;
      const { index } = timeline.locate(scroll.position);
      if (segments[index]?.id !== stageId) return;
      if (!loading.bootGateOpen() || loading.stagePinned(stageId)) return;
      const bounds = timeline.bounds()[index];
      if (!bounds) return;
      const local = t < 0 ? 0 : t > 1 ? 1 : t;
      const span = bounds.end - bounds.start;
      let global = bounds.start + local * span;
      const segment = segments[index];
      const all = timeline.bounds();
      const last = all[all.length - 1];
      const max = segment?.gate ? segmentMax(bounds) : segmentMax(last ?? bounds);
      if (global > max) global = max;
      scroll.driveTo(global, 0);
      applyClamp(scroll, timeline, index, segments);
      publish();
    },
    setSound: (on: boolean) => {
      setSoundOn(on);
      publish();
    },
    setAudioOff: (on: boolean) => {
      setAudioOff(on);
      publish();
    },
    frameKept: () => {
      machine.active?.frameKept();
    },
  };
}