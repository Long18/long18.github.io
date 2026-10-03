import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';

import {
  backdropLayerPlaneSize,
  viewRectAt,
} from '../../../../src/engine/stages/player/subjects/backdrop-model-subject';

function frustumSize(camera: PerspectiveCamera, distance: number) {
  const r = viewRectAt(camera, distance);
  return { w: r.x1 - r.x0, h: r.y1 - r.y0 };
}

describe('player backdrop cover math', () => {
  it('sizes cover layers to fill the view frustum at each aspect', () => {
    const aspects = [1280 / 800, 375 / 812];
    for (const aspect of aspects) {
      const camera = new PerspectiveCamera(30, aspect, 0.1, 100);
      camera.position.set(0, 0, 8);
      camera.updateProjectionMatrix();
      const distance = 8 + 14;
      const { w, h } = frustumSize(camera, distance);
      const { pw, ph } = backdropLayerPlaneSize({
        viewW: w,
        viewH: h,
        aspect: 16 / 9,
        anchor: 'cover',
        height: 1,
        parallax: 0.012,
      });
      const room = 1 + 2 * 0.012;
      expect(pw).toBeGreaterThanOrEqual(w * room - 1e-6);
      expect(ph).toBeGreaterThanOrEqual(h * room - 1e-6);
    }
  });

  it('sizes bottom-anchored hills at least to the configured height share', () => {
    const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
    camera.updateProjectionMatrix();
    const distance = 22;
    const { w, h } = frustumSize(camera, distance);
    const { ph } = backdropLayerPlaneSize({
      viewW: w,
      viewH: h,
      aspect: 3,
      anchor: 'bottom',
      height: 0.42,
      parallax: 0.028,
    });
    expect(ph).toBeGreaterThanOrEqual(0.42 * h);
  });
});