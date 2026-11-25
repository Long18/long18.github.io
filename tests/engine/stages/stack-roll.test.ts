import { describe, expect, it } from 'vitest';

import { stackCameraPath, stackRoll } from '../../../src/engine/stages/stack/stack-camera';

describe("stage 3 roll (Zero's)", () => {
  it('turns 90 degrees with the pull-back, then levels as the camera turns round', () => {
    expect(stackRoll(0)).toBe(0);
    expect(stackRoll(0.175)).toBeCloseTo(Math.PI / 4);
    expect(stackRoll(0.35)).toBeCloseTo(Math.PI / 2);
    expect(stackRoll(0.385)).toBeCloseTo(0);
    expect(stackRoll(1)).toBe(0);
  });
  it('rides on the shot', () => {
    expect(stackCameraPath(0.35).roll).toBeCloseTo(Math.PI / 2);
  });
});
