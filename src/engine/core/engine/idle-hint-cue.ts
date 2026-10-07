export type IdleHintCueConfig = {
  settleSec: number;
  firstSettleSec: number;
};

export const DEFAULT_IDLE_HINT_CUE: IdleHintCueConfig = {
  settleSec: 3,
  firstSettleSec: 1.5,
};

/** Same threshold as Port `stage-scroll.js` for “the scene is moving”. */
export const SCENE_MOVE_EPS = 0.002;

export type IdleHintCue = {
  tick: (dt: number, moving: boolean) => void;
  ready: () => boolean;
  reset: () => void;
};

export function createIdleHintCue(
  config: IdleHintCueConfig = DEFAULT_IDLE_HINT_CUE,
): IdleHintCue {
  let stillSec = 0;
  let hasScrolled = false;

  const tick = (dt: number, moving: boolean): void => {
    if (moving) {
      stillSec = 0;
      hasScrolled = true;
      return;
    }
    if (dt > 0) stillSec += dt;
  };

  const ready = (): boolean => {
    const delay = hasScrolled ? config.settleSec : config.firstSettleSec;
    return stillSec >= delay;
  };

  const reset = (): void => {
    stillSec = 0;
    hasScrolled = false;
  };

  return { tick, ready, reset };
}