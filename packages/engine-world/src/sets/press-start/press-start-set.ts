import { BackSide, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshMatcapMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, type PerspectiveCamera } from 'three';

import { disposeTree } from '@long18/engine-world/props/dispose-tree';
import { createZeroLoader, zeroUrl } from '@long18/engine-world/zero/zero-assets';
import type { WorldSet, WorldSetFactory } from '@long18/engine-world/sets/world-set';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';
import { PressStartParticles } from '@long18/engine-world/sets/press-start/press-start-particles';

const HAND_SCALE = 6; // Zero's `vO`: scale 6, 2 units along the pointer ray, eased 0.2 per frame
const HAND_DISTANCE = 2;
const ZERO_FOV = 30; // Zero's desktop camera (40 under 768 px); the hand is scaled up to keep its share of the frame under a wider fov

/** The dark field with its yellow rim at the bottom, drawn once on a canvas. */
function fieldTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, SCENE_COLOURS.pressStartDeep);
    grad.addColorStop(0.45, SCENE_COLOURS.pressStartMid);
    grad.addColorStop(0.8, SCENE_COLOURS.pressStartGlow);
    grad.addColorStop(1, SCENE_COLOURS.pressStartLight);
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Zero's gate scene: the green hand under the ice following the pointer (the frost layer is DOM), on the loading screen's dark field. */
const factory: WorldSetFactory = {
  stageId: 'press-start',
  build(ctx): WorldSet {
    const root = new Group();
    root.name = 'set-press-start';
    const field = fieldTexture();
    const skyGeo = new SphereGeometry(90, 24, 16);
    const skyMat = new MeshBasicMaterial({ map: field, fog: false, side: BackSide });
    root.add(new Mesh(skyGeo, skyMat));
    // The world's paper ground would show under the horizon: cover it with the field's own mid tone.
    const floorGeo = new PlaneGeometry(200, 200);
    const floorMat = new MeshBasicMaterial({ color: SCENE_COLOURS.pressStartMid, fog: false, side: DoubleSide });
    const floor = new Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    root.add(floor);

    // Gate particles (instanced, quality-scaled)
    const particles = new PressStartParticles(ctx.tier);
    root.add(particles.getObject());

    const matcap = new TextureLoader().load(zeroUrl('textures/matcap-hand.webp'));
    matcap.colorSpace = SRGBColorSpace;
    const material = new MeshMatcapMaterial({ matcap });
    const zero = createZeroLoader();
    const hand = new Group();
    ctx.camera?.add(hand); // placed in camera space, like Zero's unprojected pointer point
    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove);
    const target = new Vector3();
    let placed = false;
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
      hand.add(gltf.scene);
    });
    return {
      root,
      update(_t: number, _time: number, hold: number) {
        const cam = ctx.camera as PerspectiveCamera | undefined;
        if (!cam?.isPerspectiveCamera) return;
        const tan = Math.tan((cam.fov * Math.PI) / 360);
        hand.scale.setScalar((HAND_SCALE * tan) / Math.tan((ZERO_FOV * Math.PI) / 360));
        target.set(pointer.x * tan * cam.aspect, pointer.y * tan, -1).normalize().multiplyScalar(HAND_DISTANCE);
        if (placed) hand.position.lerp(target, 0.2);
        else hand.position.copy(target);
        placed = true;

        // Update particles with gate hold progress
        particles.update(hold);
      },
      shown(on) {
        hand.visible = on;
        particles.getObject().visible = on;
      },
      dispose() {
        alive = false;
        window.removeEventListener('pointermove', onMove);
        hand.removeFromParent();
        zero.dispose();
        matcap.dispose();
        material.dispose();
        field.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        particles.dispose();
        disposeTree(hand);
        root.clear();
      },
    };
  },
};

export default factory;
