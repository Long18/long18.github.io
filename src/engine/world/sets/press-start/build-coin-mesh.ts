import {
  BackSide,
  CanvasTexture,
  CylinderGeometry,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
} from 'three';

import { inkShell } from '../../actors/ink-shell';
import { COIN_MESH } from '../../props/coin-mesh-params';
import { DISPLAY_FAMILY } from '../../display-font';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const ACCENT = '#f2c31a';

const faceStamp = () => {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `800 72px ${DISPLAY_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('L', size / 2, size / 2 + 4);
  const tex = new CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
};

/** One thick ink-rimmed coin; built once per instance, disposed with the group. */
export function buildCoinMesh(): Group {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const face = faceStamp();
  const { radius, thickness, rimWidth } = COIN_MESH;
  const disc = new CylinderGeometry(radius, radius, thickness, 24, 1);
  // One inverted-hull shell on welded normals: the old separate rim band z-fought the face into black shards.
  const shell = inkShell(disc, rimWidth * 0.75);
  const faceM = new MeshToonMaterial({ map: face, gradientMap: ramp });
  const rimM = new MeshBasicMaterial({ color: INK });
  const shellM = new MeshBasicMaterial({ color: INK, side: BackSide });
  const paperM = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  // One disc with per-group materials (side, top cap, bottom cap): two coincident discs z-fight into stripes.
  const body = new Mesh(disc, [rimM, faceM, paperM]);
  body.rotation.x = Math.PI / 2;
  body.add(new Mesh(shell, shellM));
  const root = new Group();
  root.name = 'coin';
  root.add(body);
  root.userData.dispose = () => {
    disc.dispose();
    shell.dispose();
    shellM.dispose();
    faceM.dispose();
    rimM.dispose();
    paperM.dispose();
    face.dispose();
    ramp.dispose();
  };
  return root;
}