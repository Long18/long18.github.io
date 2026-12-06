import { gateVisible } from './gates/gate-visible';
import { createHold, type HoldTimeline } from './gates/hold';
import { scrollBounds } from './scroll-bounds';
import type { StageEnterHold } from './stage-enter-hold';
import type { Scroll } from './scroll/index';
import { SEGMENTS, segmentStarts } from './segments';

/** An auto stage leaves at 99% of its length (the clamp stops 1e-9 short of its end). */
export const AUTO_ADVANCE_AT = 0.99;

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
    // the hold control unmounts with its stage, so its release may never arrive: a new stage ends the hold
    stageHoldingReset = true;
  }

  if (input.locateExplore()) {
    scroll.clampTarget(scroll.position, scroll.position);
  } else {
    const { min, max } = scrollBounds(index, input.narrow);
    scroll.clampTarget(min, max);
  }

  const gateBefore = gateShown;
  // only a stage that ends on a hold shows the hold control; run and auto stages carry on by themselves
  const gateNow = SEGMENTS[index]?.end === 'hold' && gateVisible(gateShown, input.locateLocal());
  if (gateBefore && !gateNow) {
    stageHoldingReset = true;
    stageHold?.reset();
    stageHold = null;
  }
  if (!gateBefore && gateNow && !stageHold) {
    stageHold = createHold({ duration: SEGMENTS[index]?.holdSeconds ?? 1 });
  }
  gateShown = gateNow;
  stageHold?.step(dtMs / 1000);

  const following = SEGMENTS[index + 1];
  const end = SEGMENTS[index]?.end;
  const open = stageHold?.completed === true || (end === 'auto' && input.locateLocal() >= AUTO_ADVANCE_AT);
  if (open && following && (end === 'hold' || end === 'auto')) {
    scroll.release(segmentStarts(input.narrow)[index + 1] ?? scroll.target);
  }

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