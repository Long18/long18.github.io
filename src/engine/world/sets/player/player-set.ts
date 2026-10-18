import { Group } from 'three';

import { playerData } from '../../../stages/player/player-data';
import { stageCopy } from '../../../../content/stage-copy';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { beatWindow } from '../../../stages/beat-window';
import { buildPlayerBoard } from './player-board';
import { buildPlayerPopCoins } from './player-coins';
import { buildPlayerPodium } from './player-podium';
import { PLAYER_BOARD, PLAYER_BOARD_LIFT, PLAYER_PODIUM } from './player-layout';

const factory: WorldSetFactory = {
  stageId: 'player',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-player';
    const loc = ctx.snapshot.locale;
    const label = stageCopy(ctx.snapshot, loc, 'player')['game-label'] ?? '';
    const years = playerData(ctx.snapshot, new Date()).years;
    const board = buildPlayerBoard(label, years);
    board.root.position.set(PLAYER_BOARD.x, PLAYER_BOARD_LIFT, PLAYER_BOARD.z);
    const podium = buildPlayerPodium();
    podium.position.set(PLAYER_PODIUM.x, 0, PLAYER_PODIUM.z);
    const coins = buildPlayerPopCoins();
    board.root.add(coins.root);
    root.add(podium, board.root);
    return {
      root,
      update(t, _time, _hold, speed = 0) {
        const yearsNow = playerData(ctx.snapshot, new Date()).years;
        const live = stageCopy(ctx.snapshot, loc, 'player')['game-label'] ?? '';
        board.drawYears(yearsNow, live);
        const bar = beatWindow(t, 0.5, 1);
        board.bar.scale.x = Math.max(0.04, bar);
        coins.tick(t, speed);
      },
      dispose() {
        (podium.userData.dispose as () => void)();
        board.dispose();
        coins.dispose();
      },
    };
  },
};

export default factory;