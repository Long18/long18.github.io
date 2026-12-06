import type { SceneTone } from '@long18/engine-core';

export type SegmentEnd = 'run' | 'hold' | 'auto' | 'explore';

export type Segment = {
  id: string;
  length: number;
  end: SegmentEnd;
  sceneTone: SceneTone;
  cover: string | null;
  /** Seconds the end hold takes to fill (Zero: 3 for stage 1, 1.5 for stage 3). */
  holdSeconds?: number;
};

const NARROW_SCALE = 0.7;

/** Stage lengths in vh, Zero's own (stage 1 175, stage 2 250, stage 3 325, stage 4 368; D41). Stage 5 is the end, with no scroll of its own. */
export const SEGMENTS: readonly Segment[] = [
  { id: '1', length: 175, end: 'hold', sceneTone: 'light', cover: 'shatter', holdSeconds: 3 },
  { id: '2', length: 250, end: 'run', sceneTone: 'dark', cover: 'paper' },
  { id: '3', length: 325, end: 'hold', sceneTone: 'dark', cover: 'tunnel', holdSeconds: 1.5 },
  { id: '4', length: 368, end: 'auto', sceneTone: 'light', cover: 'cut' },
  { id: '5', length: 0, end: 'explore', sceneTone: 'light', cover: null },
];

/** Static ruler marks from layer 20. Tick placement from lengths is still a prototype gap. */
export const RULER_MARKS = [0, 0.2, 0.45, 0.7, 0.95] as const;

export function scaledLength(segment: Segment, narrow: boolean): number {
  return segment.end === 'explore' ? 0 : segment.length * (narrow ? NARROW_SCALE : 1);
}

export function segmentStarts(narrow: boolean): readonly number[] {
  const starts: number[] = [];
  let cursor = 0;
  for (const segment of SEGMENTS) {
    starts.push(cursor);
    cursor += scaledLength(segment, narrow);
  }
  return starts;
}

export function timelineLength(narrow = false): number {
  const starts = segmentStarts(narrow);
  const last = SEGMENTS[SEGMENTS.length - 1];
  return (starts[starts.length - 1] ?? 0) + scaledLength(last, narrow);
}

export function stageStart(stageId: string, narrow = false): number {
  const starts = segmentStarts(narrow);
  const index = SEGMENTS.findIndex((segment) => segment.id === stageId);
  return index >= 0 ? (starts[index] ?? 0) : 0;
}

export function locate(
  position: number,
  narrow = false,
): {
  segment: Segment;
  index: number;
  localProgress: number;
} {
  const starts = segmentStarts(narrow);
  const total = timelineLength(narrow);
  const clamped = Math.min(total, Math.max(0, position));
  for (let index = 0; index < SEGMENTS.length; index += 1) {
    const segment = SEGMENTS[index];
    const start = starts[index] ?? 0;
    const length = scaledLength(segment, narrow);
    const end = start + length;
    const last = index === SEGMENTS.length - 1;
    if (clamped < end || last || length === 0) {
      const local = length === 0 ? 1 : (clamped - start) / length;
      return {
        segment,
        index,
        localProgress: Math.min(1, Math.max(0, local)),
      };
    }
  }
  const last = SEGMENTS[SEGMENTS.length - 1];
  return { segment: last, index: SEGMENTS.length - 1, localProgress: 1 };
}
