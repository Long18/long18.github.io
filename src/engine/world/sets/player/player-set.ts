import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three';

import { playerProfile } from '../../../stages/player/player-data';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildPlayerOrbit } from './player-orbit';
import { buildPlayerHand } from './player-hand';
import { PLAYER_PODIUM, playerHandProgress } from './player-layout';

const factory: WorldSetFactory = {
  stageId: 'player',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-player';
    const profile = playerProfile(ctx.snapshot, new Date());
    const hand = buildPlayerHand(); // Zero's hand replaces the hero and podium (D41)
    hand.root.position.set(PLAYER_PODIUM.x, 1.1, PLAYER_PODIUM.z);
    const orbit = buildPlayerOrbit(profile.orbit, ctx.tier !== 'low');
    // Zero's hero is a mint field: it wraps the world's ground and sky so only the hand and the coins read.
    const fieldGeo = new SphereGeometry(90, 24, 16);
    const fieldMat = new MeshBasicMaterial({ color: 0xcfeede, fog: false, side: DoubleSide });
    const field = new Mesh(fieldGeo, fieldMat);
    const floorGeo = new PlaneGeometry(200, 200);
    const floor = new Mesh(floorGeo, fieldMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    root.add(field, floor, hand.root, orbit.root);
    return {
      root,
      update(t, time) {
        hand.progress(playerHandProgress(t));
        orbit.tick(t, time);
      },
      dispose() {
        hand.dispose();
        fieldGeo.dispose();
        floorGeo.dispose();
        fieldMat.dispose();
        orbit.dispose();
      },
    };
  },
};

export default factory;
