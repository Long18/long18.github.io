import { createHold, type HoldTimeline } from './gates/hold';
import { createStageEnterHold } from './stage-enter-hold';
import { Scroll } from './scroll/index';
import type { ExperienceBootLoading } from './loading/experience-boot-loading';
import type { Phase } from './snapshot';
import { locate, type Segment, scaledLength, segmentStarts } from './segments';
import { scrollBounds } from './scroll-bounds';

/** Ensure a stage hold exists for the segment, creating one if needed. */
export function ensureStageEndHold(segment: Segment, existing: HoldTimeline | null): HoldTimeline | null {
  if (segment.end !== 'hold' && segment.end !== 'auto') return null;
  if (existing) return existing;
  return createHold({ duration: segment.holdSeconds ?? 1 });
}

/** Called when the active stage index may have changed. */
export function onExperienceStageChanged(
  newIndex: number,
  activeIndex: number,
  enterHold: ReturnType<typeof createStageEnterHold>,
  stageHold: HoldTimeline | null,
): { activeIndex: number; stageHold: HoldTimeline | null; gateShown: boolean } | null {
  if (newIndex === activeIndex) return null;
  const next = { activeIndex: newIndex, stageHold, gateShown: false };
  enterHold.enter(newIndex);
  return next;
}

/** End the gate stroke and determine if gate should pass. */
export function endGateStroke(
  stroke: { end: () => boolean },
  phase: Phase,
): boolean {
  return phase === 'gate' && stroke.end();
}

/** Pass the opening gate via stroke - returns new state. */
export function passOpeningGate(
  stroke: { end: () => boolean },
  openingHold: ReturnType<typeof createHold>,
): { phase: Phase; openingHolding: boolean; stillMs: number; strokeAccepted: boolean } {
  const ok = endGateStroke(stroke, 'gate');
  if (!ok) return { phase: 'gate', openingHolding: true, stillMs: 0, strokeAccepted: false };
  openingHold.reset();
  return { phase: 'running', openingHolding: false, stillMs: 0, strokeAccepted: true };
}

/** Pass the opening gate via hold completion - returns new state (no stroke check). */
export function passGateByHold(
  openingHold: ReturnType<typeof createHold>,
): { phase: Phase; openingHolding: boolean; stillMs: number; strokeAccepted: boolean } {
  openingHold.reset();
  return { phase: 'running', openingHolding: false, stillMs: 0, strokeAccepted: false };
}

/** Sample a gate stroke point. */
export function sampleGateStroke(
  stroke: { sample: (x: number, y: number, t: number) => void; matches: () => boolean },
  phase: Phase,
  x: number,
  y: number,
  t: number,
): boolean {
  if (phase !== 'gate') return false;
  stroke.sample(x, y, t);
  return stroke.matches();
}

/** Sync scroll clamp based on stage. */
export function syncExperienceScrollClamp(
  scroll: Scroll,
  narrow: boolean,
  _index: number,
  isExplore: boolean,
): void {
  if (isExplore) {
    const { start, end } = scroll.getClampRange(narrow);
    scroll.clampTarget(start, end);
  } else {
    const result = locatePosition(scroll.position, narrow);
    const { min, max } = scrollBounds(result.index, narrow);
    scroll.clampTarget(min, max);
  }
}

function locatePosition(position: number, narrow: boolean) {
  return locate(position, narrow);
}

/** Tick the boot display. */
export function tickBootDisplay(
  display: ExperienceBootLoading['display'],
  dtSec: number,
  stageId: string,
): { before: number; after: number; bootGate: boolean } {
  const before = display.loadProgress();
  display.tick(dtSec, stageId);
  const after = display.loadProgress();
  return { before, after, bootGate: display.bootGateOpen() };
}