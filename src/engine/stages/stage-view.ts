import type { ReactElement } from 'react';

import type { StageContext } from './stage-context';

export type { StageContext } from './stage-context';

/** CSS custom properties a stage writes on its root, e.g. `--t`. */
export type StageVars = Record<`--${string}`, number>;

/** A stage is a React component plus pure functions of progress; CSS does the drawing. */
export type StageView = {
  id: string;
  Component: (props: { ctx: StageContext }) => ReactElement;
  /** Pure; `vars(1)` is the end state. */
  vars: (t: number) => StageVars;
  /** Pure; merged over `vars` while the gate is held. */
  hold?: (p: number) => StageVars;
  /** Counters; null when idle. The host does not reset what `update` wrote, so `vars` must cover those keys. */
  update?: (dt: number) => StageVars | null;
};
