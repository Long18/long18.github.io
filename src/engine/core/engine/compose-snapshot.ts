import { defaultCover } from '../covers/cover-kind';
import { gateVisible } from '../gates';
import type { LoadingState } from '../loading/loading-state';
import type { createQualityStepper } from '../quality/quality-stepper';
import type { createScroll } from '../scroll/scroll';
import type { createTimeline, Segment } from '../timeline/timeline';
import { buildHandoverSnapshot, type HandoverMachine } from './handover-runtime';
import type { GateAdvanceState } from './stage-advance';
import type {
  EngineGateSnapshot,
  EngineHint,
  EnginePhase,
  EngineSnapshot,
  SceneTone,
} from './snapshot';

type Scroll = ReturnType<typeof createScroll>;
type Timeline = ReturnType<typeof createTimeline>;
type Quality = ReturnType<typeof createQualityStepper>;

export type SnapshotComposeCtx = {
  loading: LoadingState;
  scroll: Scroll;
  timeline: Timeline;
  quality: Quality;
  segments: Segment[];
  gate: GateAdvanceState;
  machine: HandoverMachine;
  gateHolding: boolean;
  soundOn: boolean;
};

function totalSpan(timeline: Timeline): number {
  const bounds = timeline.bounds();
  if (bounds.length === 0) return 1;
  return bounds[bounds.length - 1].end || 1;
}

function buildGateSnapshot(
  ctx: SnapshotComposeCtx,
  index: number,
  local: number,
): EngineGateSnapshot | null {
  const segment = ctx.segments[index];
  if (!segment?.gate) return null;
  const cover = segment.cover ?? defaultCover(index);
  const shown = gateVisible(ctx.gate.gateShown, local);
  return {
    shown,
    holdProgress: ctx.gate.hold?.progress ?? 0,
    holding: ctx.gateHolding,
    cover,
  };
}

function resolvePhase(
  ctx: SnapshotComposeCtx,
  loadProgress: number,
  index: number,
): EnginePhase {
  if (loadProgress < 100) return 'loading';
  if (
    ctx.machine.advancing === 'jump' ||
    (ctx.machine.active && ctx.machine.jumpTargetIndex !== null)
  ) {
    return 'jumping';
  }
  const segment = ctx.segments[index];
  if (segment?.kind === 'gate') return 'gate';
  return 'running';
}

function resolveHint(
  ctx: SnapshotComposeCtx,
  phase: EnginePhase,
  local: number,
): EngineHint {
  if (phase === 'loading' || phase === 'jumping') return null;
  if (gateVisible(ctx.gate.gateShown, local) && phase === 'gate') return 'hold';
  if (phase === 'running') return 'scroll';
  return null;
}

export function composeEngineSnapshot(ctx: SnapshotComposeCtx): EngineSnapshot {
  const load = ctx.loading.snapshot();
  const position = ctx.scroll.position;
  const { index, local } = ctx.timeline.locate(position);
  const segment = ctx.segments[index];
  const span = totalSpan(ctx.timeline);
  const phase = resolvePhase(ctx, load.percent, index);
  const tone: SceneTone = segment?.tone ?? 'dark';

  return {
    phase,
    loadProgress: load.percent,
    stageId: segment?.id ?? '',
    stageIndex: index,
    totalProgress: span === 0 ? 0 : position / span,
    localProgress: local,
    gate: buildGateSnapshot(ctx, index, local),
    handover: buildHandoverSnapshot(ctx.machine),
    hint: resolveHint(ctx, phase, local),
    tier: ctx.quality.tier(),
    soundOn: ctx.soundOn,
    sceneTone: tone,
  };
}