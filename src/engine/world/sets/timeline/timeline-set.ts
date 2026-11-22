import { BackSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, type Texture } from 'three';

import { loadZeroAtlas } from '../../zero/zero-ktx2';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildClouds } from './timeline-clouds';
import { buildZeroTexts } from '../../zero/zero-texts';
import { STAGE4_TEXTS } from '../../zero/zero-text-specs';

const MAP_ASPECT = 2; // world.ktx2 is 8192 x 4096
const FOV = 30;
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Zero's stage 4 (D41), from the original page's source: on white, the camera at the origin flies through the cloud deck
 * (`timeline-clouds.ts`) while the aerial city (`world.ktx2`, a plane 40 units ahead, cover-fitted) zooms from 1x to ~2.27x.
 */
const factory: WorldSetFactory = {
  stageId: 'timeline',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-timeline';
    const skyGeo = new SphereGeometry(90, 24, 16);
    const skyMat = new MeshBasicMaterial({ color: 0xffffff, fog: false, side: BackSide });
    const planeH = 2 * Math.tan((FOV * Math.PI) / 360) * 40 * 1.15; // a margin for narrow screens, where the fov widens
    const cityGeo = new PlaneGeometry(planeH * MAP_ASPECT, planeH);
    const cityMat = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false });
    const city = new Mesh(cityGeo, cityMat);
    const world = new Group();
    world.position.z = -40;
    world.add(city);
    const clouds = buildClouds();
    const texts = buildZeroTexts(STAGE4_TEXTS, ctx.camera);
    root.add(new Mesh(skyGeo, skyMat), world, clouds.root);
    let map: Texture | null = null;
    let alive = true;
    let arrived = -1;
    void loadZeroAtlas('world')
      .then((tex) => {
        if (!alive) return tex.dispose();
        map = tex;
        cityMat.map = tex;
        cityMat.needsUpdate = true;
        arrived = 0;
      })
      .catch(() => {});
    return {
      root,
      update(t, time, _hold, speed = 0) {
        if (ctx.ground) ctx.ground.visible = false;
        // the city fades in over 3.5 s once it has arrived, then zooms with the scroll
        if (arrived === 0) arrived = time;
        if (arrived > 0) cityMat.opacity = Math.min(1, (time - arrived) / 3.5);
        const view = typeof window === 'undefined' ? 16 / 9 : window.innerWidth / Math.max(1, window.innerHeight);
        const zoom = Math.max(1, Math.min(5, (5 * MAP_ASPECT) / view) / 2.2);
        world.scale.setScalar(1 + (zoom - 1) * smooth(Math.min(1, Math.max(0, t))));
        clouds.update(t, time, speed);
        texts.update(t, time);
      },
      shown: (on) => texts.shown(on),
      dispose() {
        alive = false;
        texts.dispose();
        clouds.dispose();
        map?.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        cityGeo.dispose();
        cityMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
