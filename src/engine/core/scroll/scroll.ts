const EASE_PER_FRAME = 0.075;
const SPEED_SMOOTH_PER_FRAME = 0.9;
const SNAP_EPSILON = 0.01;

export type Scroll = {
  readonly target: number;
  readonly position: number;
  readonly speed: number;
  scrollBy: (delta: number) => void;
  step: (dt: number) => void;
  clamp: (min: number, max: number) => void;
  hold: (on: boolean) => void;
  driveTo: (value: number, duration: number) => void;
};

function easeFactor(dt: number): number {
  if (dt <= 0) return 0;
  return 1 - (1 - EASE_PER_FRAME) ** (dt * 60);
}

function speedSmoothFactor(dt: number): number {
  if (dt <= 0) return 0;
  return 1 - (1 - SPEED_SMOOTH_PER_FRAME) ** (dt * 60);
}

function clampValue(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function createScroll(): Scroll {
  let target = 0;
  let position = 0;
  let smoothedSpeed = 0;
  let boundMin = -Infinity;
  let boundMax = Infinity;
  let inputHeld = false;

  let driveFrom = 0;
  let driveDest = 0;
  let driveElapsed = 0;
  let driveDuration = 0;
  let driving = false;

  const applyBounds = (value: number): number =>
    clampValue(value, boundMin, boundMax);

  const applyTarget = (value: number): void => {
    target = applyBounds(value);
  };

  const scrollBy = (delta: number): void => {
    if (inputHeld || driving) return;
    applyTarget(target + delta);
  };

  const step = (dt: number): void => {
    if (dt <= 0) return;

    if (driving) {
      driveElapsed += dt;
      const t =
        driveDuration <= 0 ? 1 : Math.min(driveElapsed / driveDuration, 1);
      applyTarget(driveFrom + (driveDest - driveFrom) * t);
      if (t >= 1) driving = false;
    }

    const before = position;
    const factor = easeFactor(dt);
    position += (target - position) * factor;
    if (Math.abs(target - position) < SNAP_EPSILON) position = target;

    const instant = (position - before) / dt;
    const speedFactor = speedSmoothFactor(dt);
    smoothedSpeed += (instant - smoothedSpeed) * speedFactor;
  };

  const clamp = (min: number, max: number): void => {
    boundMin = min;
    boundMax = max;
    position = applyBounds(position);
    applyTarget(target);
  };

  const hold = (on: boolean): void => {
    inputHeld = on;
  };

  const driveTo = (value: number, duration: number): void => {
    driveFrom = target;
    driveDest = value;
    driveElapsed = 0;
    driveDuration = duration;
    if (duration <= 0) {
      driving = false;
      applyTarget(value);
      return;
    }
    driving = true;
  };

  return {
    get target() {
      return target;
    },
    get position() {
      return position;
    },
    get speed() {
      return smoothedSpeed;
    },
    scrollBy,
    step,
    clamp,
    hold,
    driveTo,
  };
}