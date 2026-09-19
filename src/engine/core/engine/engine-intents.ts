import type { LoadingDisplay } from '../loading/loading-display';
import type { createScroll } from '../scroll/scroll';
import type { createTimeline, Segment } from '../timeline/timeline';
import {
  beginAdvance,
  type HandoverMachine,
  type HandoverRuntime,
} from './handover-runtime';
import { ensureHold, maybeAutoAdvance, type GateAdvanceState } from './stage-advance';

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
      machine.jumpTargetIndex = targetIndex;
      beginAdvance(handoverRt(), 'jump');
    },
    setSound: (on: boolean) => {
      setSoundOn(on);
      publish();
    },
    frameKept: () => {
      machine.active?.frameKept();
    },
  };
}