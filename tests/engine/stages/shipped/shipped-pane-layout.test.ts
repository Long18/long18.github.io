import { describe, expect, it } from 'vitest';

import {
  layoutFrameView,
  layoutPaneMesh,
  scrollEased,
} from '../../../../src/engine/stages/shipped/shipped-motion';

const Z_CAMERA = 8;
const FOV = 30;

describe('layoutPaneMesh', () => {
  const featuredPane: Parameters<typeof layoutPaneMesh>[0]['pane'] = {
    z: 1.2,
    height: 0.3,
    aspect: 16 / 9,
    x0: -0.9,
    x1: 0.7,
    y0: -0.85,
    y1: 0.55,
    back: false,
  };

  it('spreads panes toward the view edges at mid-scroll on a wide frame', () => {
    const aspect = 1280 / 800;
    const frame = layoutFrameView(FOV, aspect, Z_CAMERA);
    const eased = scrollEased(0.32);
    const laid = layoutPaneMesh({
      pane: featuredPane,
      scrollEased: eased,
      focus: 0,
      held: 0,
      hot: 0,
      frame,
      zCamera: Z_CAMERA,
      reducedMotion: true,
    });

    expect(laid.y).toBeLessThan(-0.35);
    expect(Math.abs(laid.x)).toBeGreaterThan(0.55);
    expect(laid.scaleY).toBeGreaterThan(0.55);
  });

  it('uses the same vertical spread factor as Port (0.5 of view height share)', () => {
    const frame = layoutFrameView(FOV, 16 / 9, Z_CAMERA);
    const ny = 1;
    const withHalf = layoutPaneMesh({
      pane: { ...featuredPane, y0: ny, y1: ny },
      scrollEased: 0,
      focus: 0,
      held: 0,
      hot: 0,
      frame,
      zCamera: Z_CAMERA,
      reducedMotion: true,
    });
    const dist = Z_CAMERA - featuredPane.z;
    const vh = 2 * dist * frame.tan;
    expect(withHalf.y).toBeCloseTo(ny * 0.5 * vh, 5);
  });

  it('shrinks less toward centre than the old 0.42 vertical factor would', () => {
    const frame = layoutFrameView(FOV, 1280 / 800, Z_CAMERA);
    const eased = scrollEased(0.32);
    const laid = layoutPaneMesh({
      pane: featuredPane,
      scrollEased: eased,
      focus: 0,
      held: 0,
      hot: 0,
      frame,
      zCamera: Z_CAMERA,
      reducedMotion: true,
    });
    const ny = featuredPane.y0 + (featuredPane.y1 - featuredPane.y0) * eased;
    const dist = Z_CAMERA - featuredPane.z;
    const vh = 2 * dist * frame.tan;
    const oldCentreY = ny * 0.42 * vh;
    expect(Math.abs(laid.y)).toBeGreaterThan(Math.abs(oldCentreY));
  });

  it('narrows hero focus toward Port’s left-of-centre anchor on wide layouts', () => {
    const frame = layoutFrameView(FOV, 1280 / 800, Z_CAMERA);
    const laid = layoutPaneMesh({
      pane: featuredPane,
      scrollEased: scrollEased(0.45),
      focus: 1,
      held: 0,
      hot: 0,
      frame,
      zCamera: Z_CAMERA,
      reducedMotion: true,
    });
    const dist = Z_CAMERA - 3.4;
    const vw = 2 * dist * frame.tan * frame.aspect;
    expect(laid.x).toBeCloseTo(-0.18 * vw * frame.near, 1);
  });
});