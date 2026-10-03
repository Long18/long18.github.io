import { describe, expect, it } from 'vitest';

import {
  ASSET_MODEL_IDS,
  ASSET_TEXTURE_IDS,
  assetModelUrl,
  assetTextureUrl,
  listConfiguredPublicAssetRelPaths,
} from '../../../src/engine/assets/asset-urls';

describe('asset urls', () => {
  it('prefixes paths with BASE_URL', () => {
    expect(assetModelUrl('hand')).toMatch(/models\/godot-xr-hand\.glb$/);
    expect(assetTextureUrl('s1-sky')).toMatch(/art\/s1-sky\.jpg$/);
  });

  it('returns a root-relative url suitable for fetch', () => {
    expect(assetModelUrl('hand').startsWith('/')).toBe(true);
    expect(assetModelUrl('hand')).not.toContain('//models');
  });

  it('lists every model and texture id in public paths', () => {
    const paths = listConfiguredPublicAssetRelPaths();
    expect(paths).toHaveLength(ASSET_MODEL_IDS.length + ASSET_TEXTURE_IDS.length);
    expect(paths).toContain('models/godot-xr-hand.glb');
    expect(paths).toContain('art/town-map.jpg');
  });
});