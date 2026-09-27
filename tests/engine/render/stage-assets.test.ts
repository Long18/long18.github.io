import type { WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';

import { createStageAssetBinder } from '../../../src/engine/render/stage-assets';

describe('stage asset binder', () => {
  it('exposes dispose to cancel its upload queue', () => {
    const binder = createStageAssetBinder({} as WebGLRenderer);
    expect(typeof binder.dispose).toBe('function');
    expect(() => binder.dispose()).not.toThrow();
  });
});