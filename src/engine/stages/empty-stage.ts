import type { StageContent } from '../../content/stages';
import type { Segment } from '@long18/engine-core/timeline';
import { toStageSegment } from './stage-segment';

export function toSegment(stage: StageContent): Segment {
  return toStageSegment(stage);
}