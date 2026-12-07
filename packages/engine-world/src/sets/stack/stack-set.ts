import { BackSide, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '@long18/engine-world/sets/world-set';
import { buildMoney } from '@long18/engine-world/sets/stack/stack-money';
import { buildZeroTexts } from '@long18/engine-world/zero/zero-texts';
import { STAGE3_TEXTS } from '@long18/engine-world/zero/zero-text-specs';
import { stageLines } from '@long18/engine-world/zero/zero-text-lines';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/** Zero's stage-3 backdrop: a radial green, light at the top centre (rgb 134 163 144) through 68 102 82 to 34 52 42 at the rim. */
function backdropTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(256, 0, 0, 256, 0, 288);
    grad.addColorStop(0, SCENE_COLOURS.stackSkyTop);
    grad.addColorStop(0.5, SCENE_COLOURS.stackSkyMid);
    grad.addColorStop(1, SCENE_COLOURS.stackSkyDeep);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 288);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Zero's money beat: ten bills burning with embers over a radial green backdrop, then the clippings. */
const factory: WorldSetFactory = {
  stageId: 'stack',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-stack';
    const skyGeo = new SphereGeometry(740, 24, 16); // the camera stands up to 40 from the centre; 780 crossed the far plane (800)
    const skyMat = new MeshBasicMaterial({ color: new Color(SCENE_COLOURS.stackSkyDeep), fog: false, side: BackSide });
    const backTex = backdropTexture();
    const backGeo = new PlaneGeometry(1100, 620);
    const backMat = new MeshBasicMaterial({ map: backTex, fog: false, depthWrite: false, transparent: true });
    const RIM = new Color(SCENE_COLOURS.stackSkyDeep);
    const back = new Mesh(backGeo, backMat);
    back.position.set(0, 1.9, -500); // behind the stage-3 flight, well inside the sky sphere so it is never cut by it
    const money = buildMoney();
    const texts = buildZeroTexts(STAGE3_TEXTS, stageLines(ctx.snapshot, 'stack', STAGE3_TEXTS), SCENE_COLOURS.stackGlow, ctx.camera);
    root.add(new Mesh(skyGeo, skyMat), back, money.root);
    return {
      root,
      update(t, time, hold) {
        if (ctx.ground) ctx.ground.visible = false; // the backdrop fills the frame
        money.update(t, time, hold);
        // Zero's backdrop goes from 1 to 0 over t 0.55-0.7, leaving black behind the tunnel
        const fade = 1 - Math.min(1, Math.max(0, (t - 0.55) / 0.15));
        backMat.opacity = fade;
        skyMat.color.copy(RIM).multiplyScalar(fade);
        texts.update(t, time);
      },
      shown: (on) => texts.shown(on),
      dispose() {
        texts.dispose();
        money.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        backGeo.dispose();
        backMat.dispose();
        backTex.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
