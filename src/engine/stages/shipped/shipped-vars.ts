import type { StageVars } from '../stage-view';

/** Card i lands at t = (i + 1) / (count + 1); `--shipped` counts the landed cards. */
export function shippedVars(t: number, count: number): StageVars {
  const vars: StageVars = { '--shipped': 0 };
  for (let i = 0; i < count; i += 1) {
    const landed = t > (i + 1) / (count + 1) ? 1 : 0; // strict: a card lands just after its mark
    vars[`--card-${i}`] = landed;
    vars['--shipped'] += landed;
  }
  return vars;
}
