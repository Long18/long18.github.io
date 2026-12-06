import { coverLeaving } from '@long18/engine-core/covers/cover-kind';
import { SEGMENTS } from '@long18/engine-core/segments';
import type { StageVars } from '../stage-view';

/** Page "recul": the scene scale at full depth (neuv eases 1 to 0.92). */
export const RECUL_MIN = 0.92;
/** Seconds the next stage takes to rise in after the swap. Wall-clock, so scroll speed never stalls it. */
export const RISE_S = 1.1;
/** Share of a run stage's end over which the scene recedes with the scroll. */
export const NEAR_END = 0.08;
const VEIL_GAIN = 1.6;

export type Motion = {
  index: number;
  /** 1 right after a stage change, easing to 0. */
  rise: number;
  /** 0..1 while the current stage is leaving: the hold's progress, or nearness to the end of a run stage. */
  recede: number;
};

export type MotionInput = {
  running: boolean;
  index: number;
  local: number;
  /** The stage-end hold's progress, 0 when no hold is shown. */
  hold: number;
};

export const smooth = (x: number): number => x * x * (3 - 2 * x);
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export const createMotion = (): Motion => ({ index: -1, rise: 0, recede: 0 });

/** How far stage `index` has receded: a hold stage follows its hold (Q7), a run stage the last NEAR_END of its scroll. `cut` stages never recede. */
export function recedeAmount(index: number, local: number, hold: number): number {
  const segment = SEGMENTS[index];
  if (!segment || segment.end === 'explore' || coverLeaving(SEGMENTS, index) === 'cut') return 0;
  if (segment.end === 'hold') return clamp01(hold);
  return clamp01((local - (1 - NEAR_END)) / NEAR_END);
}

/** Advances `motion` by `dt` seconds. Returns it for chaining. */
export function stepMotion(motion: Motion, input: MotionInput, dt: number): Motion {
  if (!input.running) {
    motion.index = -1;
    motion.rise = 0;
    motion.recede = 0;
    return motion;
  }
  if (input.index !== motion.index) {
    const from = motion.index;
    // Entering from a stage whose cover is `cut` shows no rise.
    if (from >= 0 && coverLeaving(SEGMENTS, from) !== 'cut') motion.rise = 1;
    motion.index = input.index;
  }
  motion.rise = Math.max(0, motion.rise - dt / RISE_S);
  motion.recede = recedeAmount(input.index, input.local, input.hold);
  return motion;
}

/** Resting values: nothing recedes, no veil, no drift. */
export const MOTION_REST: StageVars = { '--cover-veil': 0, '--recul': 1, '--drift': 0, '--title-opacity': 1 };

/** Pure: the CSS variables for `motion`. Elements converge on the centre while the scene recedes, then settle from outside as the next one rises. */
export function motionVars(motion: Motion): StageVars {
  const depth = Math.max(motion.recede, motion.rise);
  const coverVeil = Math.max(motion.recede, Math.min(1, motion.rise * VEIL_GAIN));
  // Title opacity: during recede, stay fully visible until cover-veil > 0.5, then fade.
  // During rise, follow the cover veil (the title has already receded).
  const titleOpacity = motion.recede > 0
    ? (motion.recede <= 0.5 ? 1 : 2 * (1 - motion.recede))
    : 1 - coverVeil;
  return {
    '--cover-veil': coverVeil,
    '--recul': 1 - (1 - RECUL_MIN) * smooth(depth),
    '--drift': smooth(motion.recede) - smooth(motion.rise),
    '--title-opacity': titleOpacity,
  };
}
