import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildClouds } from './timeline-clouds';
import { buildZeroTexts } from '../../zero/zero-texts';
import { STAGE4_TEXTS } from '../../zero/zero-text-specs';

const FOV = 30;

/**
 * Zero's stage 4 (D41), from the original page's source: the camera at the origin flies through the cloud deck
 * (`timeline-clouds.ts`). Where Zero fades its aerial city in, the canvas clears to transparent and a white sheet fades out
 * over the same 3.5 s, so the owner's card floor under the canvas (`ZeroFloorBackdrop`) shows through the clouds (owner, 2026-11-27).
 */
const factory: WorldSetFactory = {
  stageId: 'timeline',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-timeline';
    const sheetH = 2 * Math.tan((FOV * Math.PI) / 360) * 40 * 3; // wide margin: the fov widens on narrow screens
    const sheetGeo = new PlaneGeometry(sheetH * 4, sheetH);
    const sheetMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
    const sheet = new Mesh(sheetGeo, sheetMat);
    sheet.position.z = -40;
    const clouds = buildClouds();
    const texts = buildZeroTexts(STAGE4_TEXTS, ctx.camera);
    root.add(sheet, clouds.root);
    let arrived = -1;
    const shown = (on: boolean) => {
      texts.shown(on);
      arrived = -1;
      if (!on && ctx.clear) ctx.clear.alpha = 1;
    };
    return {
      root,
      update(t, time, _hold, speed = 0) {
        if (ctx.ground) ctx.ground.visible = false;
        if (ctx.clear) ctx.clear.alpha = 0;
        if (arrived < 0) arrived = time;
        sheetMat.opacity = ctx.reducedMotion ? 0 : 1 - Math.min(1, (time - arrived) / 3.5); // no clock under reduced motion
        clouds.update(t, time, speed);
        texts.update(t, time);
      },
      shown,
      dispose() {
        shown(false);
        texts.dispose();
        clouds.dispose();
        sheetGeo.dispose();
        sheetMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
