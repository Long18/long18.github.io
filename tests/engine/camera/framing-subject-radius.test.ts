import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import {
  distanceForSubjectFrame,
  FRAMING_FOV_DESKTOP,
} from '../../../src/engine/camera/framing';

function projectedDiameter(
  camera: PerspectiveCamera,
  center: Vector3,
  radius: number,
  height: number,
): number {
  const top = center.y + radius;
  const bottom = center.y - radius;
  const toY = (worldY: number) => {
    const v = new Vector3(center.x, worldY, center.z);
    v.project(camera);
    return (1 - v.y) * 0.5 * height;
  };
  return Math.abs(toY(top) - toY(bottom));
}

describe('subject radius framing distance', () => {
  it('places the camera so projected diameter matches the slot within 10%', () => {
    const subjectRadius = 0.72;
    const slotSizePx = 260;
    const height = 800;
    const width = 1280;
    const target = new Vector3(0, 0.05, 0);
    const dist = distanceForSubjectFrame(subjectRadius, slotSizePx, height, FRAMING_FOV_DESKTOP);

    const camera = new PerspectiveCamera(FRAMING_FOV_DESKTOP, width / height, 0.1, 200);
    camera.position.set(target.x, target.y, target.z + dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    const diameter = projectedDiameter(camera, target, subjectRadius, height);
    expect(diameter).toBeGreaterThan(slotSizePx * 0.9);
    expect(diameter).toBeLessThan(slotSizePx * 1.1);
  });

  it('scales distance linearly with subject radius', () => {
    const base = distanceForSubjectFrame(1, 200, 600, 30);
    const scaled = distanceForSubjectFrame(2.5, 200, 600, 30);
    expect(scaled / base).toBeCloseTo(2.5, 5);
  });
});