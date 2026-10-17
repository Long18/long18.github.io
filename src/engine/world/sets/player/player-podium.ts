import {
  BoxGeometry,
  CylinderGeometry,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
} from 'three';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const ACCENT = '#f2c31a';

/** Short podium for the yellow hero. */
export function buildPlayerPodium(): Group {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const base = new CylinderGeometry(0.75, 0.82, 0.28, 24, 1);
  const cap = new BoxGeometry(1.05, 0.12, 0.85);
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const accent = new MeshToonMaterial({ color: ACCENT, gradientMap: ramp });
  const ink = new MeshBasicMaterial({ color: INK });
  const cyl = new Mesh(base, paper);
  const top = new Mesh(cap, accent);
  top.position.y = 0.18;
  const band = new Mesh(base, ink);
  band.scale.set(1.06, 0.35, 1.06);
  band.position.y = 0.05;
  const root = new Group();
  root.name = 'podium';
  root.add(cyl, band, top);
  root.userData.dispose = () => {
    base.dispose();
    cap.dispose();
    paper.dispose();
    accent.dispose();
    ink.dispose();
    ramp.dispose();
  };
  return root;
}