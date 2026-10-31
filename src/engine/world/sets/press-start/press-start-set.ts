import { Group } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildPressBubbles } from './press-start-bubbles';
import { buildPressEffects } from './press-start-effects';
import { buildPressFountain } from './press-start-fountain';
import { buildPressKickCoins } from './press-start-kick';
import { buildPressPedestal } from './press-start-pedestal';
import { pressStartLiveShot, syncPressStartFilm } from './press-start-film';

/** Low tier hides crowd pair B (see PRESS_ACTORS), so its bubble and coin go too. */
const HIDDEN_LOW = [1] as const;

const factory: WorldSetFactory = {
  stageId: 'press-start',
  build(ctx: WorldSetContext): WorldSet {
    const low = ctx.tier === 'low';
    const hidden = low ? HIDDEN_LOW : [];
    const root = new Group();
    root.name = 'set-press-start';
    const pedestal = buildPressPedestal();
    const fountain = buildPressFountain(ctx);
    const bubbles = buildPressBubbles(ctx.snapshot, ctx.reducedMotion, hidden);
    const kick = buildPressKickCoins();
    const effects = buildPressEffects({ fountain, reduced: ctx.reducedMotion, low, hiddenGroups: hidden });
    root.add(pedestal, fountain.root, kick.root, effects.root, bubbles.root);
    let last = Number.NaN;
    return {
      root,
      update(_t, time, hold, speed = 0) {
        const dt = Number.isFinite(last) ? Math.min(0.1, Math.max(0, time - last)) : 0;
        last = time;
        const w = globalThis.innerWidth;
        const h = globalThis.innerHeight;
        syncPressStartFilm(time, hold, ctx.reducedMotion, w > 0 && h > 0 ? w / h : 1.6);
        fountain.tick(time, speed);
        bubbles.update(time, hold, pressStartLiveShot().position);
        if (!ctx.reducedMotion) kick.update(time, hidden);
        effects.update(time, dt, hold);
      },
      dispose() {
        (pedestal.userData.dispose as () => void)();
        fountain.dispose();
        bubbles.dispose();
        kick.dispose();
        effects.dispose();
      },
    };
  },
};

export default factory;
