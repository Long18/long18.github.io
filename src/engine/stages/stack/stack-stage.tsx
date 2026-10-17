import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { stageDataStack } from '../stage-data';
import type { StageView } from '../stage-view';
import { StackBoard } from './stack-board';
import { createStackCast } from './stack-cast';
import { stackCameraPath } from './stack-camera';
import { stackVars } from './stack-vars';

/** Characters carry skill coins into the basin; the DOM counter tracks collected skills. */
export const stackStage = (snapshot: ContentSnapshot): StageView => {
  const coins = stageDataStack(snapshot).coins;
  const count = coins.length;
  return {
    id: 'stack',
    vars: (t) => stackVars(t, count),
    hold: (p) => ({ '--hold': p }),
    cast: createStackCast(coins),
    cameraPath: stackCameraPath,
    Component: ({ ctx }) => <StackBoard ctx={ctx} />,
  };
};
