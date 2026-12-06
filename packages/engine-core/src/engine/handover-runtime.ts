import { coverLeaving, type CoverKind } from '@long18/engine-core/covers/cover-kind';
import { createHandover, type Handover } from '@long18/engine-core/covers/handover';
import type { Segment } from '@long18/engine-core/timeline/timeline';
import type { createScroll } from '@long18/engine-core/scroll/scroll';
import type { createTimeline } from '@long18/engine-core/timeline/timeline';
import { replayEarlierSegments } from '@long18/engine-core/engine/jump';
import type { EngineHandoverSnapshot } from '@long18/engine-core/engine/snapshot';
import {
  applyClamp,
  resetHold,
  type GateAdvanceState,
} from '@long18/engine-core/engine/stage-advance';

const HANDOVER_S = 1.2;

export type AdvanceMode = 'gate' | 'jump';

export type HandoverMachine = {
  active: Handover | null;
  cover: CoverKind | null;
  from: number;
  to: number;
  t: number;
  swapped: boolean;
  jumpTargetIndex: number | null;
  /** A jump asked for while a hand-over runs; it starts when that hand-over ends. */
  pendingJumpIndex: number | null;
  advancing: AdvanceMode | null;
};

type Scroll = ReturnType<typeof createScroll>;
type Timeline = ReturnType<typeof createTimeline>;

export type HandoverRuntime = {
  segments: Segment[];
  reducedMotion: boolean;
  scroll: Scroll;
  timeline: Timeline;
  machine: HandoverMachine;
  gate: GateAdvanceState;
  syncTimeline: (position: number) => void;
  publish: () => void;
  clearGateHolding: () => void;
};

export function buildHandoverSnapshot(
  machine: HandoverMachine,
): EngineHandoverSnapshot | null {
  if (!machine.active || !machine.cover) return null;
  return { cover: machine.cover, t: machine.t, swapped: machine.swapped };
}

export function beginAdvance(
  rt: HandoverRuntime,
  mode: AdvanceMode,
): void {
  const { machine, scroll, timeline, segments, reducedMotion } = rt;
  if (machine.active) return;
  const { index } = timeline.locate(scroll.position);
  const bounds = timeline.bounds();
  let toIndex: number;
  if (mode === 'jump' && machine.jumpTargetIndex !== null) {
    toIndex = machine.jumpTargetIndex;
  } else {
    toIndex = index + 1;
    if (toIndex >= segments.length) return;
    machine.jumpTargetIndex = null;
  }

  machine.advancing = mode;
  const cover = coverLeaving(segments, index);
  machine.cover = reducedMotion ? 'cut' : cover;
  machine.from = scroll.position;
  machine.to = bounds[toIndex]?.start ?? machine.from;
  machine.t = 0;
  machine.swapped = false;

  machine.active = createHandover(machine.cover, { reducedMotion });
  scroll.hold(true);
  scroll.driveTo(machine.to, machine.cover === 'cut' ? 0 : HANDOVER_S);
  rt.clearGateHolding();
  rt.publish();
}

export function finishSwap(rt: HandoverRuntime): void {
  const { machine, scroll, timeline, segments, gate, syncTimeline } = rt;
  const bounds = timeline.bounds();
  if (machine.advancing === 'jump' && machine.jumpTargetIndex !== null) {
    const target = machine.jumpTargetIndex;
    replayEarlierSegments(segments, target);
    const start = bounds[target]?.start ?? 0;
    syncTimeline(start);
    scroll.driveTo(start, 0);
    applyClamp(scroll, timeline, target, segments);
  } else {
    const landed = timeline.locate(machine.to);
    syncTimeline(machine.to);
    applyClamp(scroll, timeline, landed.index, segments);
  }
  resetHold(gate);
}

export function tickHandover(rt: HandoverRuntime, dt: number): void {
  const { machine, scroll } = rt;
  if (!machine.active) return;
  const step = machine.active.step(dt);
  machine.t = step.t;
  if (step.swapped && !machine.swapped) {
    machine.swapped = true;
    finishSwap(rt);
  }
  machine.swapped = step.swapped;
  if (step.done) {
    machine.active = null;
    machine.cover = null;
    machine.t = 0;
    machine.swapped = false;
    machine.jumpTargetIndex = null;
    machine.advancing = null;
    scroll.hold(false);
    if (machine.pendingJumpIndex !== null) {
      machine.jumpTargetIndex = machine.pendingJumpIndex;
      machine.pendingJumpIndex = null;
      beginAdvance(rt, 'jump');
    }
  }
}