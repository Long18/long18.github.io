import type { StageVars } from '../stage-view';

const END: StageVars = { '--name-in': 1, '--crew-in': 1 };

/** The gate screen is shown at t = 0 and must be complete, so progress is ignored. */
export const pressStartVars: (t: number) => StageVars = () => END;
