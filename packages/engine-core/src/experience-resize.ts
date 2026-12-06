import { locate, scaledLength, stageStart, timelineLength } from '@long18/engine-core/segments';
import type { Scroll } from '@long18/engine-core/scroll';
import { scrollBounds } from '@long18/engine-core/scroll-bounds';

export function experienceResizeScroll(opts: {
  scroll: Scroll;
  narrow: boolean;
  nextNarrow: boolean;
  viewportHeight?: number;
}): boolean {
  const { scroll, narrow, nextNarrow } = opts;
  if (nextNarrow === narrow) return false;
  const { localProgress, segment } = locate(scroll.position, narrow);
  scroll.setLength(timelineLength(nextNarrow));
  const start = stageStart(segment.id, nextNarrow);
  const length = scaledLength(segment, nextNarrow);
  scroll.jumpTo(start + localProgress * length);
  const { index } = locate(scroll.position, nextNarrow);
  const { min, max } = scrollBounds(index, nextNarrow);
  scroll.clampTarget(min, max);
  return true;
}