const CANCEL_S = 0.4;

export type HoldTimeline = {
  press: () => void;
  release: () => void;
  step: (dt: number) => void;
  readonly progress: number;
  readonly completed: boolean;
  consumeAtOneHook: () => boolean;
  reset: () => void;
};

export type HoldOptions = {
  duration: number;
  reducedMotion?: boolean;
  onCancel?: () => void;
  onComplete?: () => void;
};

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function createHold(options: HoldOptions): HoldTimeline {
  const { duration, reducedMotion = false, onCancel, onComplete } = options;
  let progress = 0;
  let pressed = false;
  let completed = false;
  let cancelFrom = 0;
  let canceling = false;
  let atOneHookPending = false;

  const finishIfNeeded = (): void => {
    if (progress >= 1 && !completed) {
      completed = true;
      progress = 1;
      pressed = false;
      canceling = false;
      cancelFrom = 0;
      atOneHookPending = true;
      onComplete?.();
    }
  };

  const press = (): void => {
    if (completed) return;
    pressed = true;
    canceling = false;
    cancelFrom = 0;
  };

  const release = (): void => {
    if (completed || !pressed) return;
    pressed = false;
    if (progress >= 1) {
      finishIfNeeded();
      return;
    }
    onCancel?.();
    if (reducedMotion) {
      progress = 0;
      canceling = false;
      cancelFrom = 0;
      return;
    }
    cancelFrom = progress;
    canceling = cancelFrom > 0;
    if (!canceling) progress = 0;
  };

  const step = (dt: number): void => {
    if (completed) return;
    if (pressed) {
      progress = clamp01(progress + dt / duration);
      finishIfNeeded();
      return;
    }
    if (canceling && cancelFrom > 0) {
      progress = clamp01(progress - (dt * cancelFrom) / CANCEL_S);
      if (progress <= 0) {
        progress = 0;
        canceling = false;
        cancelFrom = 0;
      }
    }
  };

  const reset = (): void => {
    progress = 0;
    pressed = false;
    completed = false;
    cancelFrom = 0;
    canceling = false;
    atOneHookPending = false;
  };

  const consumeAtOneHook = (): boolean => {
    if (!atOneHookPending) return false;
    atOneHookPending = false;
    return true;
  };

  return {
    press,
    release,
    step,
    get progress() {
      return progress;
    },
    get completed() {
      return completed;
    },
    consumeAtOneHook,
    reset,
  };
}