import type { CameraShot } from '@long18/engine-world/camera-shot';
import type { StageContext } from '../stage-view';
import { ExploreCards } from './explore-cards';
import { ExploreMap } from './explore-map';
import type { Pan } from './explore-pan';
import { useExploreMode } from './use-explore-mode';

type Props = { ctx: StageContext; pan: Pan; bounds: { w: number; h: number }; shot: CameraShot };

/** Stage 5's view: the card floor, or the 3D town map when the toggle says so. */
export function ExploreView({ ctx, pan, bounds, shot }: Props) {
  return useExploreMode() === 'map' ? <ExploreMap ctx={ctx} pan={pan} bounds={bounds} shot={shot} /> : <ExploreCards ctx={ctx} />;
}
