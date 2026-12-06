import type { StageContent } from '../../content/stages';
import { STAGES } from '../../content/stages';
import { defaultCover } from '@long18/engine-core/covers';
import { autoGate, holdGate } from '@long18/engine-core/gates';
import type { Segment, SegmentGate } from '@long18/engine-core/timeline';

function resolveGate(stage: StageContent): SegmentGate | undefined {
  if (stage.end === 'none') return undefined;
  if (stage.end === 'hold') {
    const ms = stage.holdDurationMs ?? 1500;
    return holdGate(ms / 1000);
  }
  return autoGate(0.99);
}

function stageIndex(stage: StageContent): number {
  const index = STAGES.findIndex((entry) => entry.id === stage.id);
  return index < 0 ? 0 : index;
}

export function toStageSegment(stage: StageContent): Segment {
  const index = stageIndex(stage);
  const gate = resolveGate(stage);

  const segment: Segment = {
    id: stage.id,
    length: stage.lengthVh,
    kind: stage.kind,
    tone: stage.tone,
    enter: () => undefined,
    scrub: () => undefined,
    update: () => undefined,
    teardown: () => undefined,
  };

  if (gate) segment.gate = gate;
  if (index > 0) segment.cover = defaultCover(index);

  return segment;
}