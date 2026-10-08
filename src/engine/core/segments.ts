import type { SceneTone } from './snapshot';

export type SegmentEnd = 'run' | 'hold' | 'auto' | 'explore';

export type Segment = {
  id: string;
  length: number;
  end: SegmentEnd;
  sceneTone: SceneTone;
  cover: string | null;
};

/** Lengths from the story screen's `data-segments`. Stage 5 is the end, with no scroll of its own. */
export const SEGMENTS: readonly Segment[] = [
  { id: '1', length: 175, end: 'run', sceneTone: 'light', cover: 'paper' },
  { id: '2', length: 250, end: 'hold', sceneTone: 'light', cover: 'shatter' },
  { id: '3', length: 225, end: 'hold', sceneTone: 'light', cover: 'tunnel' },
  { id: '4', length: 250, end: 'auto', sceneTone: 'light', cover: 'cut' },
  { id: '5', length: 0, end: 'explore', sceneTone: 'light', cover: null },
];

/** Static ruler marks from layer 20. Tick placement from lengths is still a prototype gap. */
export const RULER_MARKS = [0, 0.2, 0.45, 0.7, 0.95] as const;

export function timelineLength(): number {
  return SEGMENTS.reduce((sum, segment) => sum + segment.length, 0);
}

export function stageStart(stageId: string): number {
  let cursor = 0;
  for (const segment of SEGMENTS) {
    if (segment.id === stageId) return cursor;
    cursor += segment.length;
  }
  return 0;
}

export function locate(position: number): {
  segment: Segment;
  index: number;
  localProgress: number;
} {
  const total = timelineLength();
  const clamped = Math.min(total, Math.max(0, position));
  let cursor = 0;
  for (let index = 0; index < SEGMENTS.length; index += 1) {
    const segment = SEGMENTS[index];
    const end = cursor + segment.length;
    const last = index === SEGMENTS.length - 1;
    if (clamped < end || last) {
      const local = segment.length === 0 ? 1 : (clamped - cursor) / segment.length;
      return {
        segment,
        index,
        localProgress: Math.min(1, Math.max(0, local)),
      };
    }
    cursor = end;
  }
  const last = SEGMENTS[SEGMENTS.length - 1];
  return { segment: last, index: SEGMENTS.length - 1, localProgress: 1 };
}
