import { BackSide, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader } from 'three';

import { zeroUrl } from '../../zero/zero-assets';

import type { WorldSet, WorldSetFactory } from '../world-set';
import { buildMoney } from './stack-money';

/** Zero's money beat: a dark green field, a giant bill that burns away as you scroll, and bills falling round it. */
const factory: WorldSetFactory = {
  stageId: 'stack',
  build(ctx): WorldSet {
    const root = new Group();
    root.name = 'set-stack';
    // Zero's dark green leather, tiled over the field.
    const leather = new TextureLoader().load(zeroUrl('textures/stage2_background2.webp'));
    leather.colorSpace = SRGBColorSpace;
    leather.wrapS = leather.wrapT = RepeatWrapping;
    leather.repeat.set(70, 35);
    const skyMat = new MeshBasicMaterial({ map: leather, color: 0x8a9f8f, fog: false, side: BackSide });
    const floorMat = new MeshBasicMaterial({ map: leather, color: 0x8a9f8f, fog: false, side: DoubleSide });
    const skyGeo = new SphereGeometry(90, 24, 16);
    const floorGeo = new PlaneGeometry(200, 200);
    const sky = new Mesh(skyGeo, skyMat);
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    const money = buildMoney(ctx.tier === 'low' ? 6 : 14);
    root.add(sky, floor, money.root);
    return {
      root,
      update: (t, time) => money.update(t, time),
      dispose() {
        money.dispose();
        for (const g of [skyGeo, floorGeo]) g.dispose();
        leather.dispose();
        skyMat.dispose();
        floorMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
