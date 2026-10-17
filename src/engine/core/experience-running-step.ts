import { gateVisible } from './gates/gate-visible';
import type { HoldTimeline } from './gates/hold';
import { scrollBounds } from './scroll-bounds';
import type { StageEnterHold } from './stage-enter-hold';
import type { Scroll } from './scroll';

export type RunningStepInput = {
  dtMs: number;
  narrow: boolean;
  activeIndex: number;
  gateShown: boolean;
  stillMs: number;
  scrolled: boolean;
  scroll: Scroll;
  enterHold: StageEnterHold;
  stageHold: HoldTimeline | null;
  locateIndex: () => number;
  locateLocal: () => number;
  locateExplore: () => boolean;
};

export type RunningStepResult = {
  moved: boolean;
  gateShown: boolean;
  stillMs: number;
  scrolled: boolean;
  activeIndex: number;
  stageHold: HoldTimeline | null;
  stageHoldingReset: boolean;
};

export function runExperienceRunningStep(input: RunningStepInput): RunningStepResult {
  const { dtMs, scroll, enterHold, stageHold: holdIn } = input;
  let { stillMs, scrolled, gateShown, activeIndex } = input;
  let stageHold = holdIn;
  let stageHoldingReset = false;

  enterHold.step(dtMs);
  if (enterHold.blocking()) {
    const { min } = scrollBounds(activeIndex, input.narrow);
    scroll.pullTargetTo(min);
  }

  const moved = scroll.step(dtMs);
  if (moved) {
    stillMs = 0;
    scrolled = true;
  } else {
    stillMs += dtMs;
  }

  const index = input.locateIndex();
  if (index !== activeIndex) {
    activeIndex = index;
    enterHold.enter(index);
    stageHold?.reset();
    stageHold = null;
    gateShown = false;
  }

  if (input.locateExplore()) {
    scroll.clampTarget(scroll.position, scroll.position);
  } else {
    const { min, max } = scrollBounds(index, input.narrow);
    scroll.clampTarget(min, max);
  }

  const gateBefore = gateShown;
  gateShown = gateVisible(gateShown, input.locateLocal());
  if (gateBefore && !gateShown) {
    stageHoldingReset = true;
    stageHold?.reset();
    stageHold = null;
  }
  stageHold?.step(dtMs / 1000);

  return {
    moved,
    gateShown,
    stillMs,
    scrolled,
    activeIndex,
    stageHold,
    stageHoldingReset,
  };
}