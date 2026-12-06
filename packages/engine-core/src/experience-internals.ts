import { createHold, type HoldTimeline } from '@long18/engine-core/gates/hold';
import type { LoadingDisplay } from '@long18/engine-core/loading/loading-display';
import type { CircleStroke } from '@long18/engine-core/gates/circle-stroke';
import { scrollBounds } from '@long18/engine-core/scroll-bounds';
import type { StageEnterHold } from '@long18/engine-core/stage-enter-hold';
import type { Scroll } from '@long18/engine-core/scroll';
import type { Phase } from '@long18/engine-core';

const STAGE_HOLD_S = 3; // Zero's default `holdDuration`

export function syncExperienceScrollClamp(
  scroll: Scroll,
  narrow: boolean,
  index: number,
  explore: boolean,
): void {
  if (explore) {
    scroll.clampTarget(scroll.position, scroll.position);
    return;
  }
  const { min, max } = scrollBounds(index, narrow);
  scroll.clampTarget(min, max);
}

export function onExperienceStageChanged(
  index: number,
  activeIndex: number,
  enterHold: StageEnterHold,
  stageHold: HoldTimeline | null,
): { activeIndex: number; stageHold: HoldTimeline | null; gateShown: boolean } | null {
  if (index === activeIndex) return null;
  enterHold.enter(index);
  stageHold?.reset();
  return { activeIndex: index, stageHold: null, gateShown: false };
}

export function ensureStageEndHold(
  segment: { end: string; holdSeconds?: number },
  stageHold: HoldTimeline | null,
): HoldTimeline | null {
  if (segment.end !== 'hold') return null;
  return stageHold ?? createHold({ duration: segment.holdSeconds ?? STAGE_HOLD_S });
}

export function passOpeningGate(
  stroke: CircleStroke,
  openingHold: HoldTimeline,
): { phase: Phase; openingHolding: boolean; stillMs: number; strokeAccepted: boolean } {
  const strokeAccepted = stroke.end();
  stroke.reset();
  openingHold.reset();
  return { phase: 'running', openingHolding: false, stillMs: 0, strokeAccepted };
}
export function tickBootDisplay(
  display: LoadingDisplay,
  dtSec: number,
  stageId: string,
): { before: number; after: number; bootGate: boolean } {
  const before = display.loadProgress();
  display.tick(dtSec, stageId);
  return { before, after: display.loadProgress(), bootGate: display.bootGateOpen() };
}

/** Feeds one pointer sample to the opening-gate stroke; true when the circle is complete. */
export function sampleGateStroke(stroke: CircleStroke, phase: Phase, x: number, y: number, t: number): boolean {
  if (phase !== 'gate') return false;
  stroke.sample(x, y, t);
  return stroke.matches();
}

/** Ends the stroke; true when it completed the circle, otherwise the stroke restarts. */
export function endGateStroke(stroke: CircleStroke, phase: Phase): boolean {
  if (phase !== 'gate') {
    stroke.reset();
    return false;
  }
  return stroke.end();
}
