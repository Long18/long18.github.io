import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** Walk and arc windows (0..1) of coin `i` of `count`. */
export function coinWindows(t: number, i: number, count: number) {
  const a = (i / count) * 0.6;
  return { carry: beatWindow(t, a, a + 0.25), drop: beatWindow(t, a + 0.25, a + 0.35) };
}

/** Coin i starts at i / count * 0.6: `--carry-i` walks over 0.25, `--drop-i` arcs into the pool over the next 0.1; `--gave-i` is 0/1 once it leaves the hands. */
export function stackVars(t: number, count: number): StageVars {
  const vars: StageVars = { '--collected': 0 };
  for (let i = 0; i < count; i += 1) {
    const { carry, drop } = coinWindows(t, i, count);
    vars[`--carry-${i}`] = carry;
    vars[`--drop-${i}`] = drop;
    const gave = drop >= 1 ? 1 : 0;
    vars[`--gave-${i}`] = gave;
    vars['--collected'] += gave;
  }
  return vars;
}
