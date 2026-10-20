import { Mesh, MeshBasicMaterial, PlaneGeometry, Scene, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';

import { createLateTextureWarmer } from '../../../src/engine/world/warm-gpu';

describe('late texture warmer', () => {
  it('uploads textures that arrive after warm-up one per frame', () => {
    const scene = new Scene();
    const textures = Array.from({ length: 6 }, () => new Texture());
    for (const map of textures) scene.add(new Mesh(new PlaneGeometry(), new MeshBasicMaterial({ map })));
    const initTexture = vi.fn();
    const warmer = createLateTextureWarmer({ initTexture }, scene);
    for (let i = 0; i < 15; i += 1) {
      warmer.step();
      expect(initTexture.mock.calls.length).toBeLessThanOrEqual(1 + i);
    }
    for (let i = 0; i < 20; i += 1) warmer.step();
    expect(new Set(initTexture.mock.calls.map((c) => c[0]))).toEqual(new Set(textures));
    expect(initTexture).toHaveBeenCalledTimes(6);
  });
});
