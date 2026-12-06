export type ProgressTweenConfig = {
  /** Seconds; frame-rate-independent ease toward the target (reference scroll feel). */
  timeConstantSec: number;
};

export const DEFAULT_PROGRESS_TWEEN: ProgressTweenConfig = {
  timeConstantSec: 0.22,
};

export type ProgressTween = {
  step: (dtSec: number, targetPercent: number) => number;
  value: () => number;
  reset: (value?: number) => void;
};

export function createProgressTween(
  config: ProgressTweenConfig = DEFAULT_PROGRESS_TWEEN,
): ProgressTween {
  let displayed = 0;

  const step = (dtSec: number, targetPercent: number): number => {
    const clamped = clampPercent(targetPercent);
    if (dtSec <= 0) {
      displayed = Math.max(displayed, clamped);
      return displayed;
    }
    const alpha = 1 - Math.exp(-dtSec / config.timeConstantSec);
    const eased = displayed + (clamped - displayed) * alpha;
    displayed = Math.max(displayed, clampPercent(eased));
    displayed = Math.min(displayed, clamped);
    // The counter shows whole numbers: within half a unit it has arrived.
    if (clamped - displayed < 0.5) displayed = clamped;
    return displayed;
  };

  const value = (): number => displayed;

  const reset = (next = 0): void => {
    displayed = clampPercent(next);
  };

  return { step, value, reset };
}

function clampPercent(value: number): number {
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}