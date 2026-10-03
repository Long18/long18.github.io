import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';

import {
  handScaleForViewport,
  handVisibleHeight,
} from '../../../../src/engine/stages/press-start/hand-placement';
import {
  fingertipWorldFromNdc,
} from '../../../../src/engine/stages/press-start/hand-pointer';
import { PRIMITIVE_HAND_WRIST_TIP } from '../../../../src/engine/stages/press-start/subjects/hand-subject';

describe('press-start hand placement', () => {
  it('matches Port visible height and scale from distance and fov', () => {
    const distance = 5.2;
    const fov = 30;
    const visible = handVisibleHeight(distance, fov);
    expect(visible).toBeCloseTo(2 * distance * Math.tan((fov * Math.PI) / 180 / 2), 5);
    const scale = handScaleForViewport(visible, PRIMITIVE_HAND_WRIST_TIP);
    expect(scale).toBeCloseTo((visible * 0.5) / PRIMITIVE_HAND_WRIST_TIP, 5);
  });

  it('places the fingertip on the pointer ray without allocating each call', () => {
    const camera = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    camera.position.set(0, 0.4, 4);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const out = new Vector3();
    const cloneSpy = vi.spyOn(Vector3.prototype, 'clone');
    fingertipWorldFromNdc(camera, 5, 0.25, -0.1, true, out);
    expect(cloneSpy).not.toHaveBeenCalled();
    cloneSpy.mockRestore();

    const dir = new Vector3();
    camera.getWorldDirection(dir);
    const fromCam = out.clone().sub(camera.position);
    expect(fromCam.length()).toBeCloseTo(5, 3);
    expect(fromCam.normalize().dot(dir.normalize())).toBeGreaterThan(0.98);
  });
});