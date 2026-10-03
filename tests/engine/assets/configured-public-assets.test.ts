import { describe, expect, it } from 'vitest';

import { listConfiguredPublicAssetRelPaths } from '../../../src/engine/assets/asset-urls';

const publicArtAndModels = new Set(
  [
    ...Object.keys(import.meta.glob('../../../public/art/**/*')),
    ...Object.keys(import.meta.glob('../../../public/models/*.glb')),
  ].map((key) => key.replace('../../../public/', '')),
);

describe('configured stage assets on disk', () => {
  it.each(listConfiguredPublicAssetRelPaths())('%s exists under public/', (rel) => {
    expect(publicArtAndModels.has(rel)).toBe(true);
  });
});