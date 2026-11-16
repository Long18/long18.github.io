import { Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three';

import { playerProfile } from '../../../stages/player/player-data';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildPlayerOrbit } from './player-orbit';
import { beatWindow } from '../../../stages/beat-window';
import { buildPlayerGarden } from './player-garden';
import { buildPlayerHand } from './player-hand';
import { buildHumanHand } from '../../props/zero-human-hand';
import { PLAYER_PODIUM, playerHandProgress } from './player-layout';

const MINT = new Color(0xcfeede);
const GRASS = new Color(0xa9bf8a);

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
    const fieldMat = new MeshBasicMaterial({ color: MINT, fog: false, side: DoubleSide });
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
        if (ctx.ground) ctx.ground.visible = show < 0.4; // the garden picture reaches below the horizon
        garden.show(show);
        floor.visible = show < 0.4;
        fieldMat.color.copy(MINT).lerp(GRASS, show); // the ground turns from mint to the garden's grass as the garden shows
        human.progress(beatWindow(t, 0.55, 0.9));
        orbit.tick(t, time);
      },
      dispose() {
        if (ctx.ground) ctx.ground.visible = true;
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
