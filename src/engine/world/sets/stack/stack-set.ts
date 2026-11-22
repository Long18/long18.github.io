import { BackSide, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildMoney } from './stack-money';
import { buildZeroTexts } from '../../zero/zero-texts';
import { STAGE3_TEXTS } from '../../zero/zero-text-specs';

/** Zero's stage-3 backdrop: a radial green, light at the top centre (rgb 134 163 144) through 68 102 82 to 34 52 42 at the rim. */
function backdropTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(256, 0, 0, 256, 0, 288);
    grad.addColorStop(0, 'rgb(134,163,144)');
    grad.addColorStop(0.5, 'rgb(68,102,82)');
    grad.addColorStop(1, 'rgb(34,52,42)');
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
    const skyGeo = new SphereGeometry(780, 24, 16);
    const skyMat = new MeshBasicMaterial({ color: new Color(34 / 255, 52 / 255, 42 / 255), fog: false, side: BackSide });
    const backTex = backdropTexture();
    const backGeo = new PlaneGeometry(1100, 620);
    const backMat = new MeshBasicMaterial({ map: backTex, fog: false, depthWrite: false });
    const back = new Mesh(backGeo, backMat);
    back.position.set(0, 1.9, -500); // behind the stage-3 flight, well inside the sky sphere so it is never cut by it
    const money = buildMoney();
    const texts = buildZeroTexts(STAGE3_TEXTS, ctx.camera);
    root.add(new Mesh(skyGeo, skyMat), back, money.root);
    return {
      root,
      update(t, time) {
        if (ctx.ground) ctx.ground.visible = false; // the backdrop fills the frame
        money.update(t, time);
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
