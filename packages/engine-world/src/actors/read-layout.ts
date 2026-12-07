import type { ActorLayout } from '@long18/engine-world/actors/actor-types';

export type AnchorRect = { id: string; x: number; y: number; w: number; h: number };

/** Pure: anchor rects (viewport px) to an `ActorLayout` relative to the section's top-left. First rect per id wins. */
export function readLayout(rects: readonly AnchorRect[], origin: { x: number; y: number }): ActorLayout {
  const layout: ActorLayout = {};
  for (const r of rects) {
    if (!r.id || r.id in layout) continue;
    layout[r.id] = { x: r.x - origin.x, y: r.y - origin.y, w: r.w, h: r.h };
  }
  return layout;
}
