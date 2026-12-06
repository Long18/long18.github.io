import type { Segment } from '@long18/engine-core/timeline/timeline';

export function replayEarlierSegments(
  segments: Segment[],
  targetIndex: number,
): void {
  for (let index = 0; index < targetIndex; index += 1) {
    segments[index]?.enter();
    segments[index]?.scrub(1);
    segments[index]?.teardown();
  }
}