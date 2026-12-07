import { BackSide, Color, CustomBlending, Group, Mesh, MeshBasicMaterial, NormalBlending, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader, type Object3D, type PerspectiveCamera } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';

import { shippedProgress } from '@long18/stages/shipped/shipped-camera';
import { buildVideoPlane } from '@long18/engine-world/props/zero-video-plane';
import { buildSkinnedHand } from '@long18/engine-world/zero/zero-skin';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '@long18/engine-world/sets/world-set';
import { buildShippedGate } from '@long18/engine-world/sets/shipped/shipped-gate';
import { buildShards } from '@long18/engine-world/sets/shipped/shipped-shards';
import { buildZeroTexts } from '@long18/engine-world/zero/zero-texts';
import { STAGE2_TEXTS } from '@long18/engine-world/zero/zero-text-specs';
import { stageLines } from '@long18/engine-world/zero/zero-text-lines';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';
import { buildRadialPull, STAGE2_RADIAL_PULL } from '@long18/engine-world/zero/zero-radial-pull';

/* Stage 2 skin states of `human_hand_2.glb`: clip progress keys and the atlas cells they show, from the original page. */
const SKIN_KEYS = [0, 0.0408, 0.0714, 0.2245, 0.3061, 0.3673, 0.4796, 0.6327, 0.7755, 0.8061, 0.8265];
const SKIN_CELLS = [[0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3]] as const;

/**
 * Zero's stage 2, in Zero's own scene coordinates (D41): the red curtain clip as a screen-space backdrop, the human hand with
 * its baked skin, the baked camera (`createShippedCameraPath`) and the glass shards with stat cards rising past the camera.
 */
const factory: WorldSetFactory = {
  stageId: 'shipped',
  build(ctx: WorldSetContext): WorldSet {
    const root = new Group();
    root.name = 'set-shipped';
    const skyGeo = new SphereGeometry(90, 24, 16);
    const skyMat = new MeshBasicMaterial({ color: new Color(SCENE_COLOURS.shippedHall), fog: false, side: BackSide });
    root.add(new Mesh(skyGeo, skyMat));
    const hand = buildSkinnedHand('human_hand_2.glb', SKIN_KEYS, SKIN_CELLS, 16.3333);
    root.add(hand.root);
    // screen-space layers ride on the camera, as on the original page
    const onCamera = new Group();
    onCamera.name = 'shipped-on-camera';
    const curtain = buildVideoPlane('stage2_background_video-desktop.mp4', 80, 45);
    curtain.mesh.position.z = -40;
    // from t 0.85 the curtain gives way to Zero's dark green leather, tiled 8 times (the start of stage 3)
    const leather = new TextureLoader().load(zeroUrl('textures/stage2_background2.webp'));
    leather.colorSpace = SRGBColorSpace;
    leather.wrapS = leather.wrapT = RepeatWrapping;
    leather.repeat.set(8, 8 * (45 / 80));
    const leatherGeo = new PlaneGeometry(80, 45);
    const leatherMat = new MeshBasicMaterial({ map: leather, transparent: true, opacity: 0, fog: false });
    const leatherPlane = new Mesh(leatherGeo, leatherMat);
    leatherPlane.position.z = -39.9;
    const shards = buildShards();
    onCamera.add(curtain.mesh, leatherPlane, shards.root);
    ctx.camera?.add(onCamera);
    const texts = buildZeroTexts(STAGE2_TEXTS, stageLines(ctx.snapshot, 'shipped', STAGE2_TEXTS), SCENE_COLOURS.shippedLine, ctx.camera);
    const vignette = buildRadialPull(ctx.camera, STAGE2_RADIAL_PULL, 'shippedGate');
    const gate = buildShippedGate(ctx.camera);
    // Zero draws the curtain and leather as a full-screen background pass; the planes are scaled to cover the view instead
    const cover = () => {
      const cam = ctx.camera as PerspectiveCamera | undefined;
      if (!cam?.isPerspectiveCamera) return;
      const h = 2 * 40 * Math.tan((cam.fov * Math.PI) / 360);
      const s = Math.max((h * cam.aspect) / 80, h / 45);
      curtain.mesh.scale.set(s, s, 1);
      leatherPlane.scale.set(s, s, 1);
    };
    let handP = -1; // Zero eases the hand toward the scroll by 0.15 a frame
    // the hand draws after the curtain (0) and the gate pane (10); its meshes arrive with the GLB, so this runs until they do
    let ordered = false;
    // NormalBlending's factors; the alpha channel keeps One, or the canvas turns see-through and the hand washes out
    hand.material.blendSrcAlpha = OneFactor;
    hand.material.blendDstAlpha = OneMinusSrcAlphaFactor;
    const order = (o: Object3D) => {
      if ((o as Mesh).isMesh) {
        o.renderOrder = 11;
        ordered = true;
      }
    };
    gate.arm(true);
    let lastTime = 0;
    curtain.setVisible(true); // a set is built shown; the host calls `shown(false)` when it builds it hidden
    return {
      root,
      update(t, time) {
        if (ctx.ground) ctx.ground.visible = false; // the curtain fills the frame
        gate.update(t, Math.min(0.1, Math.max(0, time - lastTime)));
        lastTime = time;
        cover();
        const want = shippedProgress(t);
        handP = handP < 0 ? want : handP + (want - handP) * 0.15;
        hand.progress(handP);
        const r = Math.min(1, Math.max(0, (t - 0.85) / 0.15));
        hand.opacity(1 - r);
        // in the opaque list until the fade, so three's transmission capture shows the hand through the shards as Zero's
        // does; custom blending keeps the alpha mask's soft forearm end, which an alpha cut tore off above the screen's edge
        if (!ordered) hand.root.traverse(order);
        const fading = r > 0;
        if (hand.material.transparent !== fading) {
          hand.material.transparent = fading;
          hand.material.blending = fading ? NormalBlending : CustomBlending;
          hand.material.alphaTest = fading ? 0 : 0.01;
          hand.material.needsUpdate = true;
        }
        leatherMat.opacity = Math.min(1, Math.max(0, (t - 0.93) / 0.07));
        shards.update(t, time);
        texts.update(t, time);
      },
      shown(on) {
        onCamera.visible = on;
        vignette.mesh.visible = on;
        handP = -1;
        gate.arm(on);
        texts.shown(on);
        curtain.setVisible(on);
      },
      dispose() {
        onCamera.removeFromParent();
        gate.dispose();
        vignette.dispose();
        texts.dispose();
        curtain.dispose();
        leather.dispose();
        leatherGeo.dispose();
        leatherMat.dispose();
        shards.dispose();
        hand.dispose();
        skyGeo.dispose();
        skyMat.dispose();
        root.clear();
      },
    };
  },
};

export default factory;
