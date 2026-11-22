import { BackSide, Color, Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';

import { shippedProgress } from '../../../stages/shipped/shipped-camera';
import { buildVideoPlane } from '../../props/zero-video-plane';
import { buildSkinnedHand } from '../../zero/zero-skin';
import type { WorldSet, WorldSetContext, WorldSetFactory } from '../world-set';
import { buildShards } from './shipped-shards';
import { buildZeroTexts } from '../../zero/zero-texts';
import { STAGE2_TEXTS } from '../../zero/zero-text-specs';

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
    const skyMat = new MeshBasicMaterial({ color: new Color(0x7a1010), fog: false, side: BackSide });
    root.add(new Mesh(skyGeo, skyMat));
    const hand = buildSkinnedHand('human_hand_2.glb', SKIN_KEYS, SKIN_CELLS, 16.3333);
    root.add(hand.root);
    // screen-space layers ride on the camera, as on the original page
    const onCamera = new Group();
    onCamera.name = 'shipped-on-camera';
    const curtain = buildVideoPlane('stage2_background_video-desktop.mp4', 80, 45);
    curtain.mesh.position.z = -40;
    const shards = buildShards();
    onCamera.add(curtain.mesh, shards.root);
    ctx.camera?.add(onCamera);
    const texts = buildZeroTexts(STAGE2_TEXTS, ctx.camera);
    curtain.setVisible(true); // a set is built shown; the host calls `shown(false)` when it builds it hidden
    return {
      root,
      update(t, time) {
        if (ctx.ground) ctx.ground.visible = false; // the curtain fills the frame
        hand.progress(shippedProgress(t));
        shards.update(t, time);
        texts.update(t, time);
      },
      shown(on) {
        onCamera.visible = on;
        texts.shown(on);
        curtain.setVisible(on);
      },
      dispose() {
        onCamera.removeFromParent();
        texts.dispose();
        curtain.dispose();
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
