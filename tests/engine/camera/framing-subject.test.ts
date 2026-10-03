import { describe, expect, it } from 'vitest';

import {
  distanceForFrame,
  easeFrameToward,
  FRAME_EASE_S,
  FRAMING_FOV_DESKTOP,
  FRAMING_FOV_NARROW,
  FRAMING_GAP,
  frameEaseFactor,
  framingFovForViewportWidth,
  measureFrameGoal,
  MIN_NARROW_SIZE,
  narrowFrameGoal,
  slotFrameGoal,
  viewOffsetForFrame,
} from '../../../src/engine/camera/framing';

describe('subject framing maths', () => {
  const root = { left: 0, top: 0, width: 375, height: 812 };

  it('uses prototype fov breakpoints', () => {
    expect(framingFovForViewportWidth(1280)).toBe(FRAMING_FOV_DESKTOP);
    expect(framingFovForViewportWidth(767)).toBe(FRAMING_FOV_NARROW);
  });

  it('computes narrow band between headline and content blocks', () => {
    const headlineBottom = 120;
    const blockTops = [520, 600];
    const frame = narrowFrameGoal(root, headlineBottom, blockTops, FRAMING_GAP, MIN_NARROW_SIZE);
    expect(frame).not.toBeNull();
    expect(frame!.cx).toBe(root.width / 2);
    expect(frame!.size).toBe(Math.min(520 - FRAMING_GAP - (120 + FRAMING_GAP), root.width * 0.8));
  });

  it('rejects narrow band below MIN_NARROW_SIZE', () => {
    const frame = narrowFrameGoal(root, 700, [710], FRAMING_GAP, MIN_NARROW_SIZE);
    expect(frame).toBeNull();
  });

  it('measures slot goal on wide viewports', () => {
    const wideRoot = { left: 0, top: 0, width: 1280, height: 800 };
    const slot = { left: 700, top: 200, width: 300, height: 280 };
    const goal = measureFrameGoal({
      root: wideRoot,
      slot,
      viewportWidth: wideRoot.width,
      headlineBottom: 80,
      contentBlockTops: [600],
    });
    expect(goal).toEqual(slotFrameGoal(wideRoot, slot));
  });

  it('eases with 1 - exp(-dt / 0.45)', () => {
    const dt = FRAME_EASE_S;
    expect(frameEaseFactor(dt, false)).toBeCloseTo(1 - Math.exp(-1), 5);
    expect(frameEaseFactor(dt, true)).toBe(1);
  });

  it('eases frame components toward the goal', () => {
    const current = { cx: 0, cy: 0, size: 0 };
    const goal = { cx: 100, cy: 200, size: 300 };
  const next = easeFrameToward(current, goal, FRAME_EASE_S, false);
    const k = 1 - Math.exp(-1);
    expect(next.cx).toBeCloseTo(100 * k, 4);
    expect(next.cy).toBeCloseTo(200 * k, 4);
    expect(next.size).toBeCloseTo(300 * k, 4);
  });

  it('maps frame to view offset and distance', () => {
    const frame = { cx: 640, cy: 400, size: 280 };
    const offset = viewOffsetForFrame(frame, 1280, 800);
    expect(offset.offsetX).toBe(0);
    expect(offset.offsetY).toBe(0);
    const dist = distanceForFrame(frame.size, 800, FRAMING_FOV_DESKTOP);
    expect(dist).toBeCloseTo(800 / (280 * Math.tan((30 * Math.PI) / 180 / 2)), 4);
  });
});