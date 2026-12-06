import {
  autoGateMet,
  clickGateMet,
  createCircleStroke,
  createHold,
  segmentGateVisible,
  type CircleStroke,
  type HoldTimeline,
} from '@long18/engine-core/gates';
import type { Segment } from '@long18/engine-core/timeline/timeline';
import type { createScroll } from '@long18/engine-core/scroll/scroll';
import type { createTimeline } from '@long18/engine-core/timeline/timeline';

export const SEGMENT_EPS = 1e-9;

export function segmentMax(bounds: { start: number; end: number }): number {
  return Math.max(bounds.start, bounds.end - SEGMENT_EPS);
}

type Scroll = ReturnType<typeof createScroll>;
type Timeline = ReturnType<typeof createTimeline>;

export function applyClamp(
  scroll: Scroll,
  timeline: Timeline,
  index: number,
  segments: Segment[],
): void {
  const bounds = timeline.bounds();
  const seg = bounds[index];
  if (!seg) return;
  const segment = segments[index];
  const last = bounds[bounds.length - 1];
  const max = segment?.gate
    ? segmentMax(seg)
  : segmentMax(last ?? seg);
  scroll.clamp(seg.start, max);
}

export type GateAdvanceState = {
  hold: HoldTimeline | null;
  stroke: CircleStroke | null;
  strokeChime: boolean;
  gateShown: boolean;
  clickPending: boolean;
};

export function resetHold(state: GateAdvanceState): void {
  state.hold = null;
  state.stroke?.reset();
  state.stroke = null;
  state.strokeChime = false;
  state.gateShown = false;
  state.clickPending = false;
}

export const OPENING_GATE_ID = 'press-start';

export function ensureStroke(state: GateAdvanceState): CircleStroke {
  if (!state.stroke) {
    state.stroke = createCircleStroke({
      onAccept: () => {
        state.strokeChime = true;
      },
    });
  }
  return state.stroke;
}

export function openingGateStrokeAllowed(
  index: number,
  segments: Segment[],
  local: number,
  gateShown: boolean,
): boolean {
  const segment = segments[index];
  if (segment?.id !== OPENING_GATE_ID || segment.gate?.kind !== 'hold') return false;
  return segmentGateVisible(segment.kind, gateShown, local);
}

export function tickRunningFrame(opts: {
  scroll: Scroll;
  timeline: Timeline;
  segments: Segment[];
  gate: GateAdvanceState;
  clampedIndex: number;
  reducedMotion: boolean;
  advanceGate: () => void;
  dt: number;
}): number {
  const {
    scroll,
    timeline,
    segments,
    gate,
    clampedIndex,
    reducedMotion,
    advanceGate,
    dt,
  } = opts;
  const indexAfterClamp = syncSegmentClamp(
    scroll,
    timeline,
    segments,
    clampedIndex,
    false,
    gate,
  );
  const { index, local } = timeline.locate(scroll.position);
  gate.gateShown = segmentGateVisible(segments[index]?.kind, gate.gateShown, local);
  const hold = ensureHold(gate, index, segments, reducedMotion, advanceGate);
  hold?.step(dt);
  const segment = segments[index];
  if (segment && hold) tickSegmentHoldHooks(segment, hold);
  timeline.update(dt, scroll.speed);
  maybeAutoAdvance(gate, false, local, index, segments, advanceGate);
  return indexAfterClamp;
}

export function syncSegmentClamp(
  scroll: Scroll,
  timeline: Timeline,
  segments: Segment[],
  clampedIndex: number,
  machineActive: boolean,
  gate: GateAdvanceState,
): number {
  const { index } = timeline.locate(scroll.position);
  if (!machineActive && index !== clampedIndex) {
    resetHold(gate);
    applyClamp(scroll, timeline, index, segments);
    return index;
  }
  return clampedIndex;
}

export function tickSegmentHoldHooks(segment: Segment, hold: HoldTimeline): void {
  if (hold.consumeAtOneHook()) {
    segment.hold?.(1);
    segment.holdLook?.(1);
    return;
  }
  if (hold.completed) return;
  const p = hold.progress;
  if (p <= 0) return;
  segment.hold?.(p);
  segment.holdLook?.(p);
}

export function ensureHold(
  state: GateAdvanceState,
  index: number,
  segments: Segment[],
  reducedMotion: boolean,
  onComplete: () => void,
): HoldTimeline | null {
  const segment = segments[index];
  if (!segment?.gate || segment.gate.kind !== 'hold') return null;
  if (state.hold) return state.hold;
  state.hold = createHold({
    duration: segment.gate.duration,
    reducedMotion,
    onComplete,
    onCancel: () => {
      segment.holdCancel?.();
    },
  });
  return state.hold;
}

export function maybeAutoAdvance(
  state: GateAdvanceState,
  blocked: boolean,
  local: number,
  index: number,
  segments: Segment[],
  beginAdvance: () => void,
): void {
  if (blocked) return;
  const segment = segments[index];
  const gate = segment?.gate;
  if (!gate) return;
  if (gate.kind === 'auto' && autoGateMet(local, gate)) beginAdvance();
  if (gate.kind === 'click' && clickGateMet(state.clickPending)) {
    state.clickPending = false;
    beginAdvance();
  }
}