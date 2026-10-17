import { beatWindow } from '../beat-window';
import type { StageVars } from '../stage-view';

/** Scroll progress for any remaining DOM hooks; the bar and coins are driven in the world set. */
export const playerVars = (t: number): StageVars => ({
  '--walk': beatWindow(t, 0, 0.6),
  '--card': beatWindow(t, 0.4, 0.8),
  '--bar': beatWindow(t, 0.5, 1),
});