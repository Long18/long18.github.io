import {
  CylinderGeometry,
  Mesh,
  Object3D,
  Quaternion,
  TorusGeometry,
  Vector3,
  type MeshStandardMaterial,
} from 'three';

import type { DisposalTracker } from '../../disposal-tracker';
import { skinnedMeshes } from './hand-curl-rig';

export const GATE_SLEEVE_LENGTH_SHARE = 4;
export const PLAYER_SLEEVE_LENGTH_SHARE = 6;

export function sleeveLengthForHand(handSize: number, lengthShare: number): number {
  return handSize * lengthShare;
}

export function attachKnitSleeve(
  model: Object3D,
  knit: MeshStandardMaterial,
  tracker: DisposalTracker,
  wrist: Vector3,
  along: Vector3,
  handSize: number,
  lengthShare = PLAYER_SLEEVE_LENGTH_SHARE,
): void {
  const samples: Array<[number, Vector3]> = [];
  const vertex = new Vector3();
  for (const part of skinnedMeshes(model)) {
    const { position } = part.geometry.attributes;
    for (let i = 0; i < position.count; i += 1) {
      part.getVertexPosition(i, vertex).applyMatrix4(part.matrixWorld);
      samples.push([vertex.clone().sub(wrist).dot(along), vertex.clone()]);
    }
  }
  if (samples.length === 0) return;
  const cut = Math.min(...samples.map(([d]) => d));
  const rim = samples.filter(([d]) => d < cut + handSize * 0.06);
  const wristRadius =
    rim.reduce((sum, [d, point]) => sum + point.clone().sub(wrist).addScaledVector(along, -d).length(), 0) /
    Math.max(rim.length, 1);
  const cuffAt = wrist.clone().addScaledVector(along, cut + handSize * 0.12);
  const sleeveLength = sleeveLengthForHand(handSize, lengthShare);
  const orientY = new Vector3(0, 1, 0);
  const quat = new Quaternion().setFromUnitVectors(orientY, along.clone().normalize());

  const sleeve = new Mesh(
    tracker.track(new CylinderGeometry(wristRadius * 1.3, wristRadius * 1.7, sleeveLength, 48)),
    knit,
  );
  sleeve.quaternion.copy(quat);
  sleeve.position.copy(cuffAt).addScaledVector(along, -sleeveLength / 2);
  sleeve.frustumCulled = false;

  const cuff = new Mesh(
    tracker.track(new TorusGeometry(wristRadius * 1.32, wristRadius * 0.32, 20, 64)),
    knit,
  );
  cuff.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), along);
  cuff.position.copy(cuffAt);
  cuff.frustumCulled = false;

  model.add(sleeve, cuff);
}