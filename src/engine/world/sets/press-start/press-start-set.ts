import { BackSide, Box3, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshMatcapMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3 } from 'three';

import { disposeTree } from '../../props/dispose-tree';
import { createZeroLoader, zeroUrl } from '../../zero/zero-assets';
import type { WorldSet, WorldSetFactory } from '../world-set';

const HAND_HEIGHT = 3.6;

/** The deep-green field with its light rim at the bottom, drawn once on a canvas. */
function fieldTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1c4839');
    grad.addColorStop(0.45, '#4e9782');
    grad.addColorStop(0.8, '#91c7b7');
    grad.addColorStop(1, '#d4f6eb');
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Zero's gate scene: the green hand frozen under the ice (the frost layer is DOM), on the loading screen's green field. */
const factory: WorldSetFactory = {
  stageId: 'press-start',
  build(): WorldSet {
    const root = new Group();
    root.name = 'set-press-start';
    const field = fieldTexture();
    const skyGeo = new SphereGeometry(90, 24, 16);
    const skyMat = new MeshBasicMaterial({ map: field, fog: false, side: BackSide });
    root.add(new Mesh(skyGeo, skyMat));
    // The world's paper ground would show under the horizon: cover it with the field's own mid green.
    const floorGeo = new PlaneGeometry(200, 200);
    const floorMat = new MeshBasicMaterial({ color: 0x4e9782, fog: false, side: DoubleSide });
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    root.add(floor);
    const matcap = new TextureLoader().load(zeroUrl('textures/matcap-hand.webp'));
    matcap.colorSpace = SRGBColorSpace;
    const material = new MeshMatcapMaterial({ matcap });
    const zero = createZeroLoader();
    const hand = new Group();
    root.add(hand);
    let alive = true;
    zero.loader.load(zeroUrl('models/loader_hand.glb'), (gltf) => {
      if (!alive) return disposeTree(gltf.scene);
      gltf.scene.traverse((o) => {
        const mesh = o as Mesh;
        if (mesh.isMesh) {
          mesh.material = material;
          mesh.frustumCulled = false;
        }
      });
      const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3());
      if (size.x > size.y) gltf.scene.rotation.z = Math.PI / 2; // the arm lies sideways: stand it up
      gltf.scene.updateMatrixWorld(true);
      const box = new Box3().setFromObject(gltf.scene);
      const k = HAND_HEIGHT / Math.max(box.getSize(new Vector3()).y, 0.001);
      gltf.scene.scale.setScalar(k);
      gltf.scene.position.set(-box.getCenter(new Vector3()).x * k, -box.min.y * k, -box.getCenter(new Vector3()).z * k);
      hand.add(gltf.scene);
    });
    return {
      root,
      update(_t, time) {
        hand.position.y = -0.4 + Math.sin(time * 0.6) * 0.05;
      },
      dispose() {
        alive = false;
        zero.dispose();
        matcap.dispose();
        material.dispose();
        field.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        disposeTree(hand);
        root.clear();
      },
    };
  },
};

export default factory;
