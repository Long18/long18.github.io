import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import { exploreStage } from './explore/explore-stage';
import { placeholderStage } from './placeholder-stage';
import { playerStage } from './player/player-stage';
import { shippedStage } from './shipped/shipped-stage';
import { stackStage } from './stack/stack-stage';
import { timelineStage } from './timeline/timeline-stage';
import { pressStartStage } from './press-start/press-start-stage';
import type { StageView } from './stage-view';

export const STAGE_IDS = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'] as const;

/** Every stage the host mounts, in scroll order. */
export function stageViews(snapshot: ContentSnapshot): StageView[] {
  const built: Record<string, StageView> = { 'press-start': pressStartStage, player: playerStage, shipped: shippedStage(snapshot), stack: stackStage(snapshot), timeline: timelineStage(snapshot), explore: exploreStage() };
  return STAGE_IDS.map((id) => built[id] ?? placeholderStage(id));
}
