import type { StageContent } from '../../content/stages';
import { STAGES } from '../../content/stages';
import { defaultCover } from '../core/covers/cover-kind';
import { autoGate, holdGate } from '../core/gates';
import type { Segment, SegmentGate } from '../core/timeline/timeline';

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

export function toSegment(stage: StageContent): Segment {
  const index = stageIndex(stage);
  const gate = resolveGate(stage);
  const scrub = (progress: number): void => {
    void progress;
  };
  const noop = (): void => {};

  const segment: Segment = {
    id: stage.id,
    length: stage.lengthVh,
    kind: stage.kind,
    tone: stage.tone,
    enter: noop,
    scrub,
    update: noop,
    teardown: noop,
  };

  if (gate) segment.gate = gate;
  if (index > 0) segment.cover = defaultCover(index);

  return segment;
}