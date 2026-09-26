import { describe, expect, it } from 'vitest';

import { assetModelUrl, assetTextureUrl } from '../../../src/engine/assets/asset-urls';

describe('asset urls', () => {
  it('prefixes paths with BASE_URL', () => {
    expect(assetModelUrl('hand')).toMatch(/models\/godot-xr-hand\.glb$/);
    expect(assetTextureUrl('s1-sky')).toMatch(/art\/s1-sky\.jpg$/);
  });
});