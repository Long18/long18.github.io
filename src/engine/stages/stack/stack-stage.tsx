import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { stageDataStack } from '../stage-data';
import type { StageView } from '../stage-view';
import { StackBoard } from './stack-board';
import { stackVars } from './stack-vars';

/** Characters carry skill coins into a pool; tap one to flip it; the counter tallies flips. */
export const stackStage = (snapshot: ContentSnapshot): StageView => {
  const count = stageDataStack(snapshot).coins.length;
  return {
    id: 'stack',
    vars: (t) => stackVars(t, count),
    hold: (p) => ({ '--hold': p }),
    Component: ({ ctx }) => <StackBoard ctx={ctx} />,
  };
};
