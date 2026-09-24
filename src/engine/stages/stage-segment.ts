import type { StageContent } from '../../content/stages';
import { STAGES } from '../../content/stages';
import { defaultCover } from '../core/covers/cover-kind';
import { autoGate, holdGate } from '../core/gates';
import type { Segment, SegmentGate } from '../core/timeline/timeline';
import type { StageView } from './stage-view';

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

export function toStageSegment<Ctx>(stage: StageContent, view?: StageView<Ctx>): Segment {
  const index = stageIndex(stage);
  const gate = resolveGate(stage);

  const enter = (): void => {
    view?.enter();
  };

  const scrub = (progress: number): void => {
    view?.scrub(progress);
  };

  const update = (dt: number, speed: number): void => {
    view?.update(dt, speed);
  };

  const teardown = (): void => {
    view?.teardown();
  };

  const segment: Segment = {
    id: stage.id,
    length: stage.lengthVh,
    kind: stage.kind,
    tone: stage.tone,
    enter,
    scrub,
    update,
    teardown,
  };

  if (gate) segment.gate = gate;
  if (index > 0) segment.cover = defaultCover(index);

  if (view?.hold) segment.hold = (p) => view.hold!(p);
  if (view?.holdCancel) segment.holdCancel = () => view.holdCancel!();
  if (view?.holdLook) segment.holdLook = (p) => view.holdLook!(p);

  return segment;
}