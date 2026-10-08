import { placeholderStage } from './placeholder-stage';
import type { StageView } from './stage-view';

export const STAGE_IDS = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'] as const;

/** Every stage the host mounts, in scroll order. */
export function stageViews(): StageView[] {
  return STAGE_IDS.map((id) => placeholderStage(id));
}
