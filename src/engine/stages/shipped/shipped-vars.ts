import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** The t at which card `i` of `count` lands. */
export const shippedMark = (i: number, count: number) => (i + 1) / (count + 1);

/** Card i walks in over [mark - 0.2, mark] (`--walk-i`) and lands at t = (i + 1) / (count + 1); `--shipped` counts the landed cards. */
export function shippedVars(t: number, count: number): StageVars {
  const vars: StageVars = { '--shipped': 0 };
  for (let i = 0; i < count; i += 1) {
    const mark = shippedMark(i, count);
    vars[`--walk-${i}`] = beatWindow(t, mark - 0.2, mark);
    const landed = t > mark ? 1 : 0; // strict: a card lands just after its mark
    vars[`--card-${i}`] = landed;
    vars['--shipped'] += landed;
  }
  return vars;
}
