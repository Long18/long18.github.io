import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** Walk-in, then the stat card, then the card's bar and counter. */
export const playerVars = (t: number): StageVars => ({
  '--walk': beatWindow(t, 0, 0.6),
  '--card': beatWindow(t, 0.4, 0.8),
  '--bar': beatWindow(t, 0.5, 1),
});
