import type { ActorLayout } from '@long18/engine-world/actors/actor-types';
import { readLayout, type AnchorRect } from '@long18/engine-world/actors/read-layout';

/** Reads `data-actor-anchor` rects inside `section`. Call on show and resize only, never per frame. */
export function measureAnchors(section: Element): ActorLayout {
  const box = section.getBoundingClientRect();
  const rects: AnchorRect[] = [];
  for (const el of section.querySelectorAll<HTMLElement>('[data-actor-anchor]')) {
    const r = el.getBoundingClientRect();
    rects.push({ id: el.dataset.actorAnchor ?? '', x: r.left, y: r.top, w: r.width, h: r.height });
  }
  return readLayout(rects, { x: box.left, y: box.top });
}
