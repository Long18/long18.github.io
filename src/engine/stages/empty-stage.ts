import type { StageContent } from '../../content/stages';
import type { Segment } from '../core/timeline/timeline';
import { toStageSegment } from './stage-segment';

export function toSegment(stage: StageContent): Segment {
  return toStageSegment(stage);
}