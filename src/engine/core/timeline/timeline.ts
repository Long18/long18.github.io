export type CoverKind = 'paper' | 'shatter' | 'tunnel' | 'cut';

export type SegmentGate =
  | { kind: 'hold'; duration: number }
  | { kind: 'click' }
  | { kind: 'auto'; threshold: number };

export type Segment = {
  id: string;
  length: number;
  kind: 'stage' | 'gate';
  enter: () => void;
  scrub: (p: number) => void;
  update: (dt: number, speed: number) => void;
  teardown: () => void;
  gate?: SegmentGate;
  cover?: CoverKind;
  tone?: 'dark' | 'light';
  hold?: (p: number) => void;
  holdCancel?: () => void;
  holdLook?: (p: number) => void;
};

export type SegmentBounds = {
  start: number;
  end: number;
};

export type TimelineLocation = {
  index: number;
  local: number;
};

export type Timeline = {
  bounds: () => SegmentBounds[];
  locate: (position: number) => TimelineLocation;
  setPosition: (position: number) => void;
  update: (dt: number, speed: number) => void;
  resize: (narrow: boolean) => void;
};

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function computeBounds(segments: Segment[], narrow: boolean): SegmentBounds[] {
  const scale = narrow ? 0.7 : 1;
  const result: SegmentBounds[] = [];
  let start = 0;

  for (const segment of segments) {
    const length = segment.length * scale;
    result.push({ start, end: start + length });
    start += length;
  }

  return result;
}

function locateInBounds(position: number, bounds: SegmentBounds[]): TimelineLocation {
  if (bounds.length === 0) {
    return { index: 0, local: 0 };
  }

  const value = Math.max(0, position);

  for (let index = 0; index < bounds.length; index += 1) {
    const { start, end } = bounds[index];
    const length = end - start;
    const isLast = index === bounds.length - 1;

    if (value < end || (isLast && value <= end)) {
      const local = length === 0 ? 0 : clamp01((value - start) / length);
      return { index, local };
    }
  }

  const last = bounds.length - 1;
  return { index: last, local: 1 };
}

export function createTimeline(
  segments: Segment[],
  options: { narrow: boolean },
): Timeline {
  let narrow = options.narrow;
  let segmentBounds = computeBounds(segments, narrow);
  let activeIndex = -1;
  let lastPosition: number | undefined;

  const bounds = (): SegmentBounds[] =>
    segmentBounds.map((entry) => ({ start: entry.start, end: entry.end }));

  const locate = (position: number): TimelineLocation =>
    locateInBounds(position, segmentBounds);

  const setPosition = (position: number): void => {
    const moved = lastPosition === undefined || position !== lastPosition;
    const { index, local } = locate(position);

    if (index !== activeIndex) {
      if (activeIndex >= 0) {
        segments[activeIndex]?.teardown();
      }
      segments[index]?.enter();
      activeIndex = index;
    }

    if (moved && segments[index]) {
      segments[index].scrub(local);
    }

    lastPosition = position;
  };

  const update = (dt: number, speed: number): void => {
    if (activeIndex < 0) return;
    segments[activeIndex]?.update(dt, speed);
  };

  const resize = (nextNarrow: boolean): void => {
    narrow = nextNarrow;
    segmentBounds = computeBounds(segments, narrow);
  };

  return { bounds, locate, setPosition, update, resize };
}