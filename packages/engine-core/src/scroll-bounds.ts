import { scaledLength, segmentStarts, SEGMENTS, type Segment } from '@long18/engine-core';

export const SEGMENT_EPS = 1e-9;

function runChainEnd(index: number): number {
  let end = index;
  while (SEGMENTS[end]?.end === 'run' && SEGMENTS[end + 1]) end += 1;
  return end;
}

/** Min and max virtual scroll target while the given segment is active. */
export function scrollBounds(index: number, narrow: boolean): { min: number; max: number } {
  const starts = segmentStarts(narrow);
  const endIdx = runChainEnd(index);
  const min = starts[index] ?? 0;
  let max = (starts[endIdx] ?? 0) + scaledLength(SEGMENTS[endIdx] as Segment, narrow);
  const active = SEGMENTS[index];
  if (active?.end === 'hold' || active?.end === 'auto') {
    max = Math.max(min, max - SEGMENT_EPS);
  }
  return { min, max };
}