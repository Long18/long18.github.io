import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three';

import { playerProfile } from '../../../stages/player/player-data';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildPlayerOrbit } from './player-orbit';
import { beatWindow } from '../../../stages/beat-window';
import { buildPlayerGarden } from './player-garden';
import { buildPlayerHand } from './player-hand';
import { buildHumanHand } from '../../props/zero-human-hand';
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
    const fieldMat = new MeshBasicMaterial({ color: 0xcfeede, fog: false, side: DoubleSide, transparent: true });
    const field = new Mesh(fieldGeo, fieldMat);
    const floorGeo = new PlaneGeometry(200, 200);
    const floor = new Mesh(floorGeo, fieldMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    const garden = buildPlayerGarden();
    const human = buildHumanHand();
    human.root.position.set(PLAYER_PODIUM.x + 1.5, 0.2, PLAYER_PODIUM.z + 0.9);
    root.add(field, floor, garden.mesh, hand.root, human.root, orbit.root);
    return {
      root,
      update(t, time) {
        garden.tick(time);
        hand.progress(playerHandProgress(t));
        const show = beatWindow(t, 0.45, 0.8);
        garden.show(show);
        fieldMat.opacity = 1 - show; // the garden replaces the mint field as it fades in
        human.progress(beatWindow(t, 0.55, 0.9));
        orbit.tick(t, time);
      },
      dispose() {
        hand.dispose();
        human.dispose();
        garden.dispose();
        fieldGeo.dispose();
        floorGeo.dispose();
        fieldMat.dispose();
        orbit.dispose();
      },
    };
  },
};

export default factory;
