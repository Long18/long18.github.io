/** Panel first-line arrival (Q2); core waits at least this long before releasing scroll. */
export const FIRST_LINE_ARRIVE_MS = 800;
/** Never block longer than one second after stage entry (Q1). */
export const ENTER_HOLD_MAX_MS = 1000;

export type StageEnterHold = {
  enter: (stageIndex: number) => void;
  step: (dtMs: number) => void;
  blocking: () => boolean;
};

export function createStageEnterHold(): StageEnterHold {
  let stageIndex = -1;
  let elapsedMs = 0;
  let blocking = false;

  const enter = (nextIndex: number): void => {
    if (nextIndex === stageIndex) return;
    stageIndex = nextIndex;
    elapsedMs = 0;
    blocking = true;
  };

  const step = (dtMs: number): void => {
    if (!blocking || dtMs <= 0) return;
    elapsedMs += dtMs;
    if (elapsedMs >= FIRST_LINE_ARRIVE_MS || elapsedMs >= ENTER_HOLD_MAX_MS) blocking = false;
  };

  return { enter, step, blocking: () => blocking };
}