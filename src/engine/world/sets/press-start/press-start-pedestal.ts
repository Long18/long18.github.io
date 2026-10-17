import {
  CylinderGeometry,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
} from 'three';

import { PRESS_PEDESTAL } from './press-start-layout';

const PAPER = '#f4f3ef';
const INK = '#14140f';

/** Low round pedestal with an ink rim at the world origin. */
export function buildPressPedestal(): Group {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const { radius, height } = PRESS_PEDESTAL;
  const top = new CylinderGeometry(radius, radius + 0.08, height, 32, 1);
  const rim = new CylinderGeometry(radius + 0.14, radius + 0.14, height * 0.35, 32, 1);
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const ink = new MeshBasicMaterial({ color: INK });
  const body = new Mesh(top, paper);
  const band = new Mesh(rim, ink);
  band.position.y = height * 0.22;
  const root = new Group();
  root.name = 'pedestal';
  root.add(body, band);
  root.userData.dispose = () => {
    top.dispose();
    rim.dispose();
    paper.dispose();
    ink.dispose();
    ramp.dispose();
  };
  return root;
}