import { BackSide, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, SpriteMaterial, SphereGeometry, type Texture } from 'three';

import { beatWindow } from '../../../stages/beat-window';
import { loadZeroAtlas } from '../../zero/zero-ktx2';
import type { WorldSet, WorldSetFactory } from '../world-set';

const SKY = new Color(0xe6f3f6);
const CLOUDS = 26;
const SPREAD = 16; // how far a cloud travels sideways while the sky parts

/** A soft white puff drawn on a canvas. */
function puffTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(c);
}

/** Zero's clouds beat: white cloud banks part to show the aerial city (`world.ktx2`) below; scrolling back closes them. */
const factory: WorldSetFactory = {
  stageId: 'timeline',
  build(): WorldSet {
    const root = new Group();
    root.name = 'set-timeline';
    const skyGeo = new SphereGeometry(90, 24, 16);
    const skyMat = new MeshBasicMaterial({ color: SKY, fog: false, side: BackSide });
    const cityGeo = new PlaneGeometry(64, 32);
    const cityMat = new MeshBasicMaterial({ color: 0xffffff, fog: false, side: DoubleSide });
    const city = new Mesh(cityGeo, cityMat);
    city.rotation.x = -Math.PI / 2;
    city.position.y = 0.05;
    let map: Texture | null = null;
    let alive = true;
    void loadZeroAtlas('world')
      .then((tex) => {
        if (!alive) return tex.dispose();
        map = tex;
        cityMat.map = tex;
        cityMat.needsUpdate = true;
      })
      .catch(() => {});
    const puff = puffTexture();
    const clouds = Array.from({ length: CLOUDS }, (_, i) => {
      const mat = new SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false });
      const sprite = new Sprite(mat);
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      sprite.position.set(side * (row % 5) * 1.2, 3.5 + (row % 3) * 0.6, 6 - row * 1.4);
      sprite.scale.setScalar(9 + (i % 4) * 2);
      root.add(sprite);
      return { sprite, mat, side, x0: sprite.position.x, y0: sprite.position.y };
    });
    root.add(skyGeoMesh(skyGeo, skyMat), city);
    return {
      root,
      update(t) {
        const part = beatWindow(t, 0.15, 0.75);
        for (const c of clouds) {
          c.sprite.position.x = c.x0 + c.side * part * SPREAD;
          c.sprite.position.y = c.y0 + part * 1.2;
          c.mat.opacity = 1 - part * 0.5;
        }
      },
      dispose() {
        alive = false;
        for (const c of clouds) c.mat.dispose();
        puff.dispose();
        map?.dispose();
        for (const g of [skyGeo, cityGeo]) g.dispose();
        skyMat.dispose();
        cityMat.dispose();
        root.clear();
      },
    };
  },
};

const skyGeoMesh = (geometry: SphereGeometry, material: MeshBasicMaterial) => new Mesh(geometry, material);

export default factory;
