const FRAME_MS = 1000 / 60;
const KEEP = 0.925;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Eases `position` toward `target`. 7.5% of the gap per frame at 60 Hz. */
export function easeToward(position: number, target: number, dtMs: number): number {
  if (position === target || dtMs <= 0) return position;
  const blend = 1 - KEEP ** (dtMs / FRAME_MS);
  const next = position + (target - position) * blend;
  return Math.abs(target - next) < 0.001 ? target : next;
}

/** One virtual scroll position. Input moves the target; `step` eases toward it. */
export class Scroll {
  position: number;
  target: number;

  constructor(
    readonly length: number,
    start = 0,
  ) {
    const clamped = clamp(start, 0, length);
    this.position = clamped;
    this.target = clamped;
  }

  scrollBy(delta: number): void {
    this.target = clamp(this.target + delta, 0, this.length);
  }

  jumpTo(position: number): void {
    const next = clamp(position, 0, this.length);
    this.target = next;
    this.position = next;
  }

  step(dtMs: number): boolean {
    if (this.position === this.target) return false;
    this.position = easeToward(this.position, this.target, dtMs);
    return true;
  }
}
