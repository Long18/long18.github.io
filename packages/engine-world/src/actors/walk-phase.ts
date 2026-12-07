import { ACTOR_HEIGHT_PX } from '@long18/engine-world/actors/actor-types';

/** Walk phase from distance travelled (scale-adjusted CSS px) so feet do not skate. */
export function walkPhase(distancePx: number, strideRatio = 0.9): number {
  const p = (distancePx / (ACTOR_HEIGHT_PX * strideRatio)) % 1;
  return p < 0 ? p + 1 : p;
}
