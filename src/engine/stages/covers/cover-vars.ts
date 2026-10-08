import { COVER_SPECS, type CoverKind } from '../../core/covers/cover-kind';
import type { StageVars } from '../stage-view';

/** 1 off screen, 0 fully covering at `swapAt`, back to 1 at the end. `cut` has no progress: CoverLayer plays a one-shot line. */
function away(t: number, swapAt: number): number {
  if (t <= swapAt) return swapAt === 0 ? 0 : 1 - t / swapAt;
  return (t - swapAt) / (1 - swapAt);
}

/** Pure: the CSS variables that draw cover `kind` at handover progress `t` (0..1). */
export function coverVars(kind: CoverKind, t: number): StageVars {
  const swapAt = COVER_SPECS[kind].swapAt;
  const k = away(t, swapAt);
  const vars: StageVars = { '--cover-t': t };
  if (kind === 'paper') vars['--cover-y'] = t <= swapAt ? 100 * k : -100 * k;
  else if (kind === 'shatter') vars['--cover-draw'] = k;
  else if (kind === 'tunnel') vars['--cover-r'] = 150 * k;
  return vars;
}
