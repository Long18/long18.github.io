import { stepVelocity } from '../scroll-velocity';
import { segmentStarts, timelineLength } from '../segments';

const EASE_PER_FRAME = 0.075;
const FRAME_MS = 1000 / 60;
const RELEASE_MIN_SPEED = 6;

export type Scroll = {
  readonly position: number;
  readonly target: number;
  readonly velocity: number;
  readonly maxLength: number;
  readonly viewportHeightPx: number;
  scrollBy: (delta: number) => void;
  step: (dtMs: number) => boolean;
  jumpTo: (position: number) => void;
  setLength: (length: number) => void;
  setViewportHeight: (px: number) => void;
  clampTarget: (min: number, max: number) => void;
  pullTargetTo: (min: number) => void;
  release: (to: number) => void;
  driveTo: (value: number, duration: number) => void;
  hold: (on: boolean) => void;
  getClampRange: (narrow: boolean) => { start: number; end: number };
  clamp: (min: number, max: number) => void;
};

function easeFactor(dtMs: number): number {
  if (dtMs <= 0) return 0;
  return 1 - (1 - EASE_PER_FRAME) ** (dtMs / FRAME_MS);
}

function snapEpsilonVh(viewportHeightPx: number): number {
  if (viewportHeightPx <= 0) return 0.001;
  return 0.5 / viewportHeightPx;
}

function clampValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeToward(
  position: number,
  target: number,
  dtMs: number,
  viewportHeightPx: number,
): number {
  if (position === target || dtMs <= 0) return position;
  const next = position + (target - position) * easeFactor(dtMs);
  const snap = snapEpsilonVh(viewportHeightPx);
  return Math.abs(target - next) < snap ? target : next;
}

export function createScroll(): Scroll {
  let position = 0;
  let target = 0;
  let velocity = 0;
  let maxLength = 0;
  let viewportHeightPx = 1080;
  let releaseTo: number | null = null;
  let inputHeld = false;

  let driveFrom = 0;
  let driveDest = 0;
  let driveElapsed = 0;
  let driveDuration = 0;
  let driving = false;

  const scrollBy = (delta: number): void => {
    if (inputHeld || driving) return;
    target = clampValue(target + delta, 0, maxLength);
  };

  const step = (dtMs: number): boolean => {
    if (dtMs <= 0) return false;

    if (driving) {
      driveElapsed += dtMs;
      const t = driveDuration <= 0 ? 1 : Math.min(driveElapsed / driveDuration, 1);
      target = driveFrom + (driveDest - driveFrom) * t;
      if (t >= 1) driving = false;
    }

    const before = position;
    position = easeToward(position, target, dtMs, viewportHeightPx);
    if (releaseTo !== null && position < target) {
      position = Math.min(target, position + (RELEASE_MIN_SPEED * dtMs) / 1000);
    }
    velocity = stepVelocity(velocity, position - before, dtMs);
    if (position === target && before === target) return false;
    if (releaseTo !== null && position >= releaseTo) releaseTo = null;
    return position !== target;
  };

  const jumpTo = (pos: number): void => {
    const next = clampValue(pos, 0, maxLength);
    target = next;
    position = next;
    releaseTo = null;
  };

  const setLength = (length: number): void => {
    maxLength = Math.max(0, length);
    position = clampValue(position, 0, maxLength);
    target = clampValue(target, 0, maxLength);
  };

  const setViewportHeight = (px: number): void => {
    if (px > 0) viewportHeightPx = px;
  };

  const doClamp = (min: number, max: number): void => {
    if (releaseTo !== null) max = Math.max(max, releaseTo);
    target = clampValue(target, min, max);
    position = clampValue(position, min, max);
  };

  const clampTarget = doClamp;
  const clamp = doClamp;

  const pullTargetTo = (min: number): void => {
    if (target < min) target = min;
    if (position < min) position = min;
  };

  const release = (to: number): void => {
    if (releaseTo !== null) return;
    releaseTo = to;
    target = to;
  };

  const driveTo = (value: number, duration: number): void => {
    driveFrom = target;
    driveDest = value;
    driveElapsed = 0;
    driveDuration = duration;
    if (duration <= 0) {
      driving = false;
      target = value;
      return;
    }
    driving = true;
  };

  const hold = (on: boolean): void => {
    inputHeld = on;
  };

  const getClampRange = (narrow: boolean): { start: number; end: number } => {
    const starts = segmentStarts(narrow);
    const total = timelineLength(narrow);
    return { start: starts[0] ?? 0, end: total };
  };

  return {
    get position() {
      return position;
    },
    get target() {
      return target;
    },
    get velocity() {
      return velocity;
    },
    get maxLength() {
      return maxLength;
    },
    get viewportHeightPx() {
      return viewportHeightPx;
    },
    scrollBy,
    step,
    jumpTo,
    setLength,
    setViewportHeight,
    clampTarget,
    clamp,
    pullTargetTo,
    release,
    driveTo,
    hold,
    getClampRange,
  };
}