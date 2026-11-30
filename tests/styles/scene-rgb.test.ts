import { describe, expect, it } from 'vitest';

import { sceneAlpha, sceneGlsl, sceneRgb } from '../../src/styles/scene-rgb';

describe('scene colour channels', () => {
  it('read a palette hex as raw sRGB, GLSL and canvas alpha', () => {
    expect(sceneRgb('stackDust')).toEqual([128 / 255, 128 / 255, 128 / 255]);
    expect(sceneRgb('stackEmber', 4)[0]).toBe(4);
    expect(sceneGlsl('stackDust')).toBe('0.502, 0.502, 0.502');
    expect(sceneAlpha('pressStartDeep', 0.5)).toBe('#12121280');
    expect(sceneAlpha('pressStartDeep', 0)).toBe('#12121200');
  });
});
