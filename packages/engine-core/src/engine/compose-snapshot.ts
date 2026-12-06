import { defaultCover } from '@long18/engine-core/covers/cover-kind';
import { segmentGateVisible } from '@long18/engine-core/gates';
import type { LoadingDisplay } from '@long18/engine-core/loading/loading-display';
import type { createQualityStepper } from '@long18/engine-core/quality/quality-stepper';
import type { createScroll } from '@long18/engine-core/scroll/scroll';
import type { createTimeline, Segment } from '@long18/engine-core/timeline/timeline';
import { buildHandoverSnapshot, type HandoverMachine } from '@long18/engine-core/engine/handover-runtime';
import type { IdleHintCue } from '@long18/engine-core/engine/idle-hint-cue';
import type { GateAdvanceState } from '@long18/engine-core/engine/stage-advance';
import type {
  EngineGateSnapshot,
  EngineHint,
  EnginePhase,
  EngineSnapshot,
  SceneTone,
} from '@long18/engine-core/engine/snapshot';

type Scroll = ReturnType<typeof createScroll>;
type Timeline = ReturnType<typeof createTimeline>;
type Quality = ReturnType<typeof createQualityStepper>;

export type SnapshotComposeCtx = {
  loading: LoadingDisplay;
  scroll: Scroll;
  timeline: Timeline;
  quality: Quality;
  segments: Segment[];
  gate: GateAdvanceState;
  machine: HandoverMachine;
  gateHolding: boolean;
  soundOn: boolean;
  audioOff: boolean;
  idleHint: IdleHintCue;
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
  const shown = segmentGateVisible(segment.kind, ctx.gate.gateShown, local);
  const stroke = ctx.gate.stroke;
  return {
    shown,
    holdProgress: ctx.gate.hold?.progress ?? 0,
    strokeProgress: stroke?.progress() ?? 0,
    strokeDrawing: stroke?.drawing() ?? false,
    strokeNearComplete: stroke?.nearComplete() ?? false,
    strokeSpeed: stroke?.speed() ?? 0,
    strokeAccepted: ctx.gate.strokeChime,
    holding: ctx.gateHolding,
    cover,
  };
}

function resolvePhase(
  ctx: SnapshotComposeCtx,
  index: number,
  stageId: string,
): EnginePhase {
  if (!ctx.loading.bootGateOpen()) return 'loading';
  if (ctx.loading.stagePinned(stageId)) return 'loading';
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
  holdGateActive: boolean,
  kind: Segment['kind'] | undefined,
): EngineHint {
  if (phase === 'loading' || phase === 'jumping') return null;
  if (ctx.machine.active) return null;
  if (holdGateActive && segmentGateVisible(kind, ctx.gate.gateShown, local)) return null;
  if (!ctx.idleHint.ready()) return null;
  if (phase === 'gate') return 'hold';
  if (phase === 'running') return 'scroll';
  return null;
}

export function composeEngineSnapshot(ctx: SnapshotComposeCtx): EngineSnapshot {
  const loadProgress = ctx.loading.loadProgress();
  const position = ctx.scroll.position;
  const { index, local } = ctx.timeline.locate(position);
  const segment = ctx.segments[index];
  const stageId = segment?.id ?? '';
  const span = totalSpan(ctx.timeline);
  const phase = resolvePhase(ctx, index, stageId);
  const tone: SceneTone = segment?.tone ?? 'dark';
  const holdGateActive = segment?.gate?.kind === 'hold';

  return {
    phase,
    loadProgress,
    stageId,
    stageIndex: index,
    totalProgress: span === 0 ? 0 : position / span,
    localProgress: local,
    gate: buildGateSnapshot(ctx, index, local),
    handover: buildHandoverSnapshot(ctx.machine),
    hint: resolveHint(ctx, phase, local, holdGateActive, segment?.kind),
    tier: ctx.quality.tier(),
    soundOn: ctx.soundOn,
    audioOff: ctx.audioOff,
    sceneTone: tone,
  };
}