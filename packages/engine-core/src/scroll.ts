import { stepVelocity } from '@long18/engine-core';

const EASE_PER_FRAME = 0.075;
const FRAME_MS = 1000 / 60;
/** vh per second. Easing alone never lands (it halves the gap forever), so a released gate crawls at least this fast. */
const RELEASE_MIN_SPEED = 6;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeFactor(dtMs: number): number {
  if (dtMs <= 0) return 0;
  return 1 - (1 - EASE_PER_FRAME) ** (dtMs / FRAME_MS);
}

export function snapEpsilonVh(viewportHeightPx: number): number {
  if (viewportHeightPx <= 0) return 0.001;
  return 0.5 / viewportHeightPx;
}

/** Eases `position` toward `target`. 7.5% of the gap per frame at 60 Hz (Q6). */
export function easeToward(
  position: number,
  target: number,
  dtMs: number,
  viewportHeightPx = 1080,
): number {
  if (position === target || dtMs <= 0) return position;
  const next = position + (target - position) * easeFactor(dtMs);
  const snap = snapEpsilonVh(viewportHeightPx);
  return Math.abs(target - next) < snap ? target : next;
}

/** One virtual scroll position. Input moves the target; `step` eases toward it. */
export class Scroll {
  position: number;
  target: number;
  /** Set when a gate opens: the clamp lets the target reach here, then forgets it. */
  releaseTo: number | null = null;
  /** Smoothed speed in vh per second, updated by every `step` (see scroll-velocity.ts). */
  velocity = 0;
  private maxLength: number;
  private viewportHeightPx = 1080;

  constructor(length: number, start = 0) {
    this.maxLength = Math.max(0, length);
    const clamped = clamp(start, 0, this.maxLength);
    this.position = clamped;
    this.target = clamped;
  }

  setViewportHeight(px: number): void {
    if (px > 0) this.viewportHeightPx = px;
  }

  setLength(length: number): void {
    this.maxLength = Math.max(0, length);
    this.position = clamp(this.position, 0, this.maxLength);
    this.target = clamp(this.target, 0, this.maxLength);
  }

  release(to: number): void {
    if (this.releaseTo !== null) return;
    this.releaseTo = to;
    this.target = to;
  }

  clampTarget(min: number, max: number): void {
    if (this.releaseTo !== null) max = Math.max(max, this.releaseTo);
    this.target = clamp(this.target, min, max);
    this.position = clamp(this.position, min, max);
  }

  pullTargetTo(min: number): void {
    if (this.target < min) this.target = min;
    if (this.position < min) this.position = min;
  }

  scrollBy(delta: number): void {
    this.target = clamp(this.target + delta, 0, this.maxLength);
  }

  jumpTo(position: number): void {
    const next = clamp(position, 0, this.maxLength);
    this.target = next;
    this.position = next;
    this.releaseTo = null;
  }

  step(dtMs: number): boolean {
    const before = this.position;
    this.position = easeToward(this.position, this.target, dtMs, this.viewportHeightPx);
    if (this.releaseTo !== null && this.position < this.target) {
      this.position = Math.min(this.target, this.position + (RELEASE_MIN_SPEED * dtMs) / 1000);
    }
    this.velocity = stepVelocity(this.velocity, this.position - before, dtMs);
    if (this.position === this.target && before === this.target) return false;
    if (this.releaseTo !== null && this.position >= this.releaseTo) this.releaseTo = null;
    return this.position !== this.target;
  }
}