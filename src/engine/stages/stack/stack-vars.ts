import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** Coin i drops over a window that starts at i / count * 0.7 and lasts 0.3. */
export function stackVars(t: number, count: number): StageVars {
  const vars: StageVars = {};
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * 0.7;
    vars[`--coin-${i}`] = beatWindow(t, a, a + 0.3);
  }
  return vars;
}
