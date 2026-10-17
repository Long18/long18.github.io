import {
  BackSide,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  TubeGeometry,
  Vector3,
} from 'three';

import type { JellyKit } from '../../actors/jelly-kit';
import { roadPoint } from './timeline-road-curve';

const PAPER = '#f4f3ef';
const INK = '#14140f';

/** Ribbon road with ink edge hull; built once. */
export function buildRoadMesh(kit: JellyKit, outline: boolean): { group: Group; dispose(): void } {
  const ramp = (kit.colors.yellow as MeshToonMaterial).gradientMap;
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const ink = new MeshBasicMaterial({ color: INK, side: BackSide });
  const points = Array.from({ length: 65 }, (_, i) => {
    const p = roadPoint(i / 64);
    return new Vector3(p.x, p.y + 0.02, p.z);
  });
  const curve = new CatmullRomCurve3(points);
  const tube = new TubeGeometry(curve, 96, 0.42, 10, false);
  const road = new Mesh(tube, paper);
  road.castShadow = true;
  road.receiveShadow = true;
  const group = new Group();
  group.add(road);
  if (outline) {
    const edge = new Mesh(tube, ink);
    edge.scale.setScalar(1.04);
    group.add(edge);
  }
  return {
    group,
    dispose() {
      tube.dispose();
      paper.dispose();
      ink.dispose();
    },
  };
}