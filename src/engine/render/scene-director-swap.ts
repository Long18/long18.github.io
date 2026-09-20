import type { Group } from 'three';

import { SCENE_DIRECTOR_TIMINGS } from './scene-director-config';

export type SwapTween = {
  fromId: string | null;
  toId: string;
  elapsed: number;
  complete: boolean;
};

export function beginSwap(
  current: SwapTween | null,
  fromId: string | null,
  toId: string,
  instant: boolean,
): SwapTween {
  if (instant || fromId === null || fromId === toId) {
    return { fromId, toId, elapsed: Number.POSITIVE_INFINITY, complete: true };
  }
  if (current && !current.complete && current.toId === toId) return current;
  return { fromId, toId, elapsed: 0, complete: false };
}

export function tickSwap(swap: SwapTween, dt: number): void {
  if (swap.complete) return;
  swap.elapsed += dt;
  const grow = SCENE_DIRECTOR_TIMINGS.subjectGrowSec;
  if (swap.elapsed >= grow) {
    swap.complete = true;
  }
}

export function applySwapVisuals(
  swap: SwapTween,
  roots: Map<string, Group>,
  activeId: string,
): void {
  const shrinkSec = SCENE_DIRECTOR_TIMINGS.subjectShrinkSec;
  const growSec = SCENE_DIRECTOR_TIMINGS.subjectGrowSec;

  for (const [id, root] of roots) {
    if (swap.complete) {
      root.visible = id === activeId;
      root.scale.setScalar(id === activeId ? 1 : 0);
      continue;
    }

    const isOutgoing = id === swap.fromId;
    const isIncoming = id === swap.toId;

    if (!isOutgoing && !isIncoming) {
      root.visible = false;
      root.scale.setScalar(0);
      continue;
    }

    root.visible = true;

    if (isOutgoing && swap.fromId) {
      const t = lerp01(swap.elapsed / shrinkSec);
      root.scale.setScalar(1 - t);
    }

    if (isIncoming) {
      const t = lerp01(swap.elapsed / growSec);
      root.scale.setScalar(t);
    }
  }
}

function lerp01(t: number): number {
  if (t < 0) return 0;
  if (t > 1) return 1;
  return t;
}