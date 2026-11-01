import { Group } from 'three';

import { playerProfile } from '../../../stages/player/player-data';
import { stageSiteText } from '../../../../content/snapshot/fixture-stage-text';
import { stageCopy } from '../../../../content/stage-copy';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { beatWindow } from '../../../stages/beat-window';
import { buildPlayerBoard } from './player-board';
import type { BoardText } from './player-board-face';
import { buildPlayerOrbit } from './player-orbit';
import { buildPlayerPodium } from './player-podium';
import { PLAYER_BOARD, PLAYER_BOARD_LIFT, PLAYER_BOARD_SCALE, PLAYER_PODIUM } from './player-layout';

const factory: WorldSetFactory = {
  stageId: 'player',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-player';
    const copy = stageCopy(ctx.snapshot, ctx.snapshot.locale, 'player');
    const profile = playerProfile(ctx.snapshot, new Date());
    const fixture = (k: string) => stageSiteText.find((r) => r.key === `stage.player.${k}`)?.value[ctx.snapshot.locale];
    // Published copy, else the fixture copy that CI fills in.
    const label = (k: string) => copy[`profile-${k}`] ?? fixture(`profile-${k}`) ?? k;
    const text: BoardText = {
      ...profile,
      labels: {
        class: label('class'),
        base: label('base'),
        level: label('level'),
        xp: label('xp'),
        shipped: label('shipped'),
        skills: label('skills'),
        studio: label('studio'),
      },
    };
    const board = buildPlayerBoard(text);
    board.root.scale.setScalar(PLAYER_BOARD_SCALE);
    board.root.position.set(PLAYER_BOARD.x, PLAYER_BOARD_LIFT * PLAYER_BOARD_SCALE, PLAYER_BOARD.z);
    const podium = buildPlayerPodium();
    podium.position.set(PLAYER_PODIUM.x, 0, PLAYER_PODIUM.z);
    const orbit = buildPlayerOrbit(profile.orbit, ctx.tier !== 'low');
    root.add(podium, board.root, orbit.root);
    let alive = true;
    // Canvas text is drawn with fallback fonts until the web fonts load; repaint once they have.
    void document.fonts?.ready.then(() => alive && board.paint(text, true));
    return {
      root,
      update(t, time) {
        board.fill(beatWindow(t, 0.5, 1));
        orbit.tick(t, time);
      },
      dispose() {
        alive = false;
        (podium.userData.dispose as () => void)();
        board.dispose();
        orbit.dispose();
      },
    };
  },
};

export default factory;
