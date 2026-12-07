import { BackSide, CanvasTexture, Color, DoubleSide, SRGBColorSpace, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three';

import { Vector3 } from 'three';

import { playerFrame } from '@long18/stages/player/player-camera';
import { beatWindow } from '@long18/stages/beat-window';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '@long18/engine-world/sets/world-set';
import { buildPlayerCoins } from '@long18/engine-world/sets/player/player-coins';
import { buildPlayerGarden } from '@long18/engine-world/sets/player/player-garden';
import { buildPlayerHands } from '@long18/engine-world/sets/player/player-hands';
import { buildPetals } from '@long18/engine-world/sets/player/player-petals';
import { buildPortal } from '@long18/engine-world/sets/player/player-portal';
import { buildZeroGrade } from '@long18/engine-world/zero/zero-grade';
import { buildZeroTexts } from '@long18/engine-world/zero/zero-texts';
import { STAGE1_TEXTS } from '@long18/engine-world/zero/zero-text-specs';
import { stageLines } from '@long18/engine-world/zero/zero-text-lines';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/** A vertical gold to paper gradient for the sky sphere (the equator, where the horizon sits, is the pale end). */
function skyGradient(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, SCENE_COLOURS.playerSkyTop);
    grad.addColorStop(0.35, SCENE_COLOURS.playerGlow);
    grad.addColorStop(0.5, SCENE_COLOURS.playerSkyHorizon);
    grad.addColorStop(1, SCENE_COLOURS.playerSkyHorizon);
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const GROUND = new Color(SCENE_COLOURS.playerSkyHorizon);
const GRASS = new Color(SCENE_COLOURS.playerGrass);

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/**
 * Zero's stage 1, in Zero's own scene coordinates (D41): the green hand and the human hand from the original files, the baked
 * camera (`playerCameraPath`), the coin ring round the green hand, and the garden that fades in behind them.
 */
const factory: WorldSetFactory = {
  stageId: 'player',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-player';
    const hands = buildPlayerHands();
    const coins = buildPlayerCoins();
    const fieldGeo = new SphereGeometry(90, 24, 16);
    const fieldMat = new MeshBasicMaterial({ color: GROUND, fog: false, side: DoubleSide });
    // the hero sky: lineage gold above, fading to the paper of the ground at the horizon
    const skyTex = skyGradient();
    const skyMat = new MeshBasicMaterial({ map: skyTex, fog: false, side: BackSide });
    const field = new Mesh(fieldGeo, skyMat);
    // Zero's stage-1 background crossfades from its sky to plain white over t 0.1-0.5, before the garden
    const whiteGeo = new SphereGeometry(89, 24, 16);
    const whiteMat = new MeshBasicMaterial({ fog: false, side: BackSide, transparent: true, opacity: 0, depthWrite: false });
    const white = new Mesh(whiteGeo, whiteMat);
    const floorGeo = new PlaneGeometry(200, 200);
    const floor = new Mesh(floorGeo, fieldMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    const garden = buildPlayerGarden(ctx.camera);
    const petals = buildPetals(ctx.camera);
    let lastTime = 0;
    // Zero's hold: a yellow ripple speeds up from the centre while the frame sinks to red and black (`_driveGateRipple`)
    const grade = buildZeroGrade(ctx.camera);
    let rippleTime = 0;
    let rippleFade = 0;
    const portal = buildPortal();
    root.add(field, white, floor, hands.root, coins.ring, portal.mesh);
    const texts = buildZeroTexts(STAGE1_TEXTS, stageLines(ctx.snapshot, 'player', STAGE1_TEXTS), SCENE_COLOURS.playerLine, ctx.camera);
    const anchor = new Vector3(0.966, 0.847, 0.395); // GreenHandRig, until the file arrives
    return {
      root,
      update(t, time, hold = 0, speed = 0) {
        garden.tick();
        // Zero's petals show from t 0.25 and swirl in over t 0.25-0.85
        const dt = Math.min(0.1, Math.max(0, time - lastTime));
        petals.update(beatWindow(t, 0.25, 0.85), dt, t > 0.25);
        lastTime = time;
        if (hold > 0) {
          rippleTime += dt;
          rippleFade = 1;
        } else rippleFade = Math.max(0, rippleFade - dt / 0.5); // a cancelled hold fades the ripple over 0.5 s
        if (rippleFade === 0) rippleTime = 0;
        const intensity = (0.4 + 0.6 * hold) * rippleFade;
        grade.set(1 - hold, 0.85 * hold, intensity * 0.15, rippleTime, 0.75 - 0.55 * hold);
        const pr = Math.min(2, window.devicePixelRatio || 1); // gl_FragCoord is in device pixels
        hands.ripple(intensity, rippleTime, 0.75 - 0.55 * hold, window.innerWidth * pr, window.innerHeight * pr);
        texts.update(t, time);
        portal.update(t, time);
        // the stage scrubs frames 0..390; the hold gate plays 390..557, as on the original page
        const p = hold > 0 ? 0.7 + 0.3 * easeInOutCubic(hold) : playerFrame(t) / 557;
        hands.progress(p);
        hands.idle(dt);
        hands.fancy.worldOf('GreenHandRig', anchor);
        coins.update(t, time, anchor, speed);
        const show = beatWindow(t, 0.5, 0.7);
        if (ctx.ground) ctx.ground.visible = show < 0.4; // the garden picture reaches below the horizon
        garden.show(show, beatWindow(t, 0.3, 1));
        floor.visible = show < 0.4;
        fieldMat.color.copy(GROUND).lerp(GRASS, show);
        whiteMat.opacity = beatWindow(t, 0.1, 0.5) * (1 - show);
      },
      shown(on) {
        texts.shown(on);
        if (!on) {
          grade.hide();
          garden.hide();
          petals.mesh.visible = false;
        }
      },
      dispose() {
        texts.dispose();
        grade.dispose();
        portal.dispose();
        petals.dispose();
        if (ctx.ground) ctx.ground.visible = true;
        hands.dispose();
        coins.dispose();
        garden.dispose();
        fieldGeo.dispose();
        floorGeo.dispose();
        fieldMat.dispose();
        skyMat.dispose();
        whiteGeo.dispose();
        whiteMat.dispose();
        skyTex.dispose();
      },
    };
  },
};

export default factory;
