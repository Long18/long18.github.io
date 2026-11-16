import { AnimationMixer, Box3, BackSide, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, Vector3, type AnimationAction } from 'three';

import { beatWindow } from '../../../stages/beat-window';
import { disposeTree } from '../../props/dispose-tree';
import { buildHumanHand } from '../../props/zero-human-hand';
import { buildVideoPlane } from '../../props/zero-video-plane';
import { createZeroLoader, zeroUrl } from '../../zero/zero-assets';
import type { WorldSet, WorldSetFactory } from '../world-set';

const RED = new Color(0x7a1010);
export const SHATTER_WIDTH = 7; // world units across the pane of glass

/** The pane of glass (`stage2_glass-shatter.glb`): its clip breaks it into about ninety shards; `progress(p)` scrubs it. */
function buildGlass() {
  const root = new Group();
  const zero = createZeroLoader();
  const material = new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, side: DoubleSide, depthWrite: false });
  let mixer: AnimationMixer | null = null;
  let action: AnimationAction | null = null;
  let duration = 0;
  let pending = 0;
  let alive = true;
  const progress = (p: number) => {
    pending = p;
    if (!mixer || !action) return;
    action.time = duration * Math.min(1, Math.max(0, p));
    mixer.update(0);
  };
  zero.loader.load(zeroUrl('models/stage2_glass-shatter.glb'), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    gltf.scene.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.material = material;
        mesh.frustumCulled = false;
      }
    });
    const clip = gltf.animations[0];
    if (clip) {
      duration = clip.duration;
      mixer = new AnimationMixer(gltf.scene);
      action = mixer.clipAction(clip);
      action.play();
      action.paused = true;
    }
    gltf.scene.updateMatrixWorld(true);
    const box = new Box3().setFromObject(gltf.scene);
    const k = SHATTER_WIDTH / Math.max(box.getSize(new Vector3()).x, 0.001);
    gltf.scene.scale.setScalar(k);
    gltf.scene.position.copy(box.getCenter(new Vector3()).multiplyScalar(-k));
    root.add(gltf.scene);
    progress(pending);
  });
  return {
    root,
    progress,
    dispose() {
      alive = false;
      zero.dispose();
      material.dispose();
      disposeTree(root);
    },
  };
}

const factory: WorldSetFactory = {
  stageId: 'shipped',
  build(): WorldSet {
    const root = new Group();
    root.name = 'set-shipped';
    // Zero's red hall: a deep red field over the world's ground and sky.
    const fieldMat = new MeshBasicMaterial({ color: RED, fog: false, side: DoubleSide });
    const skyGeo = new SphereGeometry(90, 24, 16);
    const floorGeo = new PlaneGeometry(200, 200);
    const skyMat = new MeshBasicMaterial({ color: RED, fog: false, side: BackSide });
    const sky = new Mesh(skyGeo, skyMat);
    const floor = new Mesh(floorGeo, fieldMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.03;
    // The red hall is Zero's own curtain clip, a plane behind the hand and the glass.
    const curtain = buildVideoPlane('stage2_background_video-desktop.mp4', 60, 34);
    curtain.mesh.position.set(0, 4, -12);
    curtain.setVisible(true);
    const hand = buildHumanHand('human_hand_2.glb', 3);
    hand.root.position.set(0, 1.6, 0);
    const glass = buildGlass();
    glass.root.position.set(0, 1.9, 1.2);
    root.add(sky, floor, curtain.mesh, hand.root, glass.root);
    return {
      root,
      update(t) {
        hand.progress(beatWindow(t, 0, 0.3));
        glass.progress(beatWindow(t, 0.3, 0.75));
      },
      dispose() {
        curtain.dispose();
        hand.dispose();
        glass.dispose();
        skyGeo.dispose();
        floorGeo.dispose();
        fieldMat.dispose();
        skyMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
