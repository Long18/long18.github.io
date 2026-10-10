import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** Coin i starts at i / count * 0.6: `--carry-i` walks over 0.25, `--drop-i` arcs into the pool over the next 0.1; `--gave-i` is 0/1 once it leaves the hands. */
export function stackVars(t: number, count: number): StageVars {
  const vars: StageVars = {};
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * 0.6;
    vars[`--carry-${i}`] = beatWindow(t, a, a + 0.25);
    const drop = beatWindow(t, a + 0.25, a + 0.35);
    vars[`--drop-${i}`] = drop;
    vars[`--gave-${i}`] = drop > 0 ? 1 : 0;
  }
  return vars;
}
