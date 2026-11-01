import type { Slot } from './beat-slots';

/** Depth factor per element: the larger k, the nearer it is and the further it drifts. */
export const DEPTH_K: Record<Slot | 'title', number> = { title: 0.06, tl: 0.1, bl: 0.08, tr: 0.16, br: 0.14 };

/** Reach of the drift at `--drift` = 1: neuv's offset = -(centre - viewport centre) * k, scaled up for a short handover. */
const DRIFT_GAIN = 2.5;

/** Pixels an element moves at `--drift` = 1; its centre sits at `centreY` in a viewport `height` tall. */
export function depthOffset(centreY: number, height: number, k: number): number {
  return -(centreY - height / 2) * k * DRIFT_GAIN;
}
