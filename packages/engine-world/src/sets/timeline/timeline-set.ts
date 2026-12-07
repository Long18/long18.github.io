import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '@long18/engine-world/sets/world-set';
import { buildClouds } from '@long18/engine-world/sets/timeline/timeline-clouds';
import { sheetOpacity } from '@long18/engine-world/sets/timeline/timeline-sheet';
import { buildZeroTexts } from '@long18/engine-world/zero/zero-texts';
import { STAGE4_TEXTS } from '@long18/engine-world/zero/zero-text-specs';
import { stageLines } from '@long18/engine-world/zero/zero-text-lines';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

const FOV = 30;

/**
 * Zero's stage 4 (D41), from the original page's source: the camera at the origin flies through the cloud deck
 * (`timeline-clouds.ts`). Where Zero fades its aerial city in, the canvas clears to transparent and a white sheet clears
 * with the scroll (`timeline-sheet.ts`), so the owner's card floor under the canvas (`ZeroFloorBackdrop`) shows through the
 * clouds only late in the stage (owner, 2026-11-27 and 2026-12-03).
 */
const factory: WorldSetFactory = {
  stageId: 'timeline',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-timeline';
    const sheetH = 2 * Math.tan((FOV * Math.PI) / 360) * 40 * 3; // wide margin: the fov widens on narrow screens
    const sheetGeo = new PlaneGeometry(sheetH * 4, sheetH);
    const sheetMat = new MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false });
    const sheet = new Mesh(sheetGeo, sheetMat);
    sheet.position.z = -40;
    const clouds = buildClouds();
    const texts = buildZeroTexts(STAGE4_TEXTS, stageLines(ctx.snapshot, 'timeline', STAGE4_TEXTS), SCENE_COLOURS.timelineLine, ctx.camera);
    root.add(sheet, clouds.root);
    // Zero's arrival flash: the foreground goes from white to clear in 0.3 s (power2.out), over clouds and all
    const flashGeo = new PlaneGeometry(4, 4);
    const flashMat = new MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
    const flash = new Mesh(flashGeo, flashMat);
    flash.position.z = -0.5;
    flash.renderOrder = 1000;
    flash.frustumCulled = false;
    ctx.camera?.add(flash);
    let arrived = -1;
    const shown = (on: boolean) => {
      texts.shown(on);
      arrived = -1;
      if (!on && ctx.clear) ctx.clear.alpha = 1;
      if (!on) flash.visible = false;
    };
    return {
      root,
      update(t, time, _hold, speed = 0) {
        if (ctx.ground) ctx.ground.visible = false;
        if (ctx.clear) ctx.clear.alpha = 0;
        if (arrived < 0) arrived = time;
        sheetMat.opacity = sheetOpacity(t, ctx.reducedMotion); // the cloud cover follows the scroll, not the clock
        const f = ctx.reducedMotion ? 1 : Math.min(1, (time - arrived) / 0.3);
        flashMat.opacity = (1 - f) * (1 - f);
        flash.visible = flashMat.opacity > 0.001;
        // Zero scales the stage 4 text group from 0 to 1 over 2 s (power2.out) as the stage opens
        const g = ctx.reducedMotion ? 1 : Math.min(1, (time - arrived) / 2);
        texts.root.scale.setScalar(Math.max(0.001, 1 - (1 - g) * (1 - g)));
        clouds.update(t, time, speed);
        texts.update(t, time);
      },
      shown,
      dispose() {
        shown(false);
        texts.dispose();
        clouds.dispose();
        flash.removeFromParent();
        flashGeo.dispose();
        flashMat.dispose();
        sheetGeo.dispose();
        sheetMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
