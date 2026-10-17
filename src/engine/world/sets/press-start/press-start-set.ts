import { Group } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildPressFountain } from './press-start-fountain';
import { buildPressPedestal } from './press-start-pedestal';
import { syncPressStartOrbit } from './press-start-orbit';

const factory: WorldSetFactory = {
  stageId: 'press-start',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-press-start';
    const pedestal = buildPressPedestal();
    const fountain = buildPressFountain(ctx);
    root.add(pedestal, fountain.root);
    return {
      root,
      update(_t, time, _hold, speed = 0) {
        syncPressStartOrbit(time, ctx.reducedMotion);
        fountain.tick(time, speed);
      },
      dispose() {
        (pedestal.userData.dispose as () => void)();
        fountain.dispose();
      },
    };
  },
};

export default factory;