import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';
import { POP_COINS } from './player-group';

/** Walk-in, then the stat card, then the card's bar and counter; each pop coin flips to 1 as the bar passes its threshold. */
export const playerVars = (t: number): StageVars => {
  const bar = beatWindow(t, 0.5, 1);
  const vars: StageVars = { '--walk': beatWindow(t, 0, 0.6), '--card': beatWindow(t, 0.4, 0.8), '--bar': bar };
  POP_COINS.forEach((c, i) => {
    vars[`--pop${i}`] = bar >= c.at ? 1 : 0;
  });
  return vars;
};
