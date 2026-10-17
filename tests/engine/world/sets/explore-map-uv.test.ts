import { describe, expect, it } from 'vitest';

import { EXPLORE_MAP_SIZE, uvToWorld } from '../../../../src/engine/world/sets/explore/explore-map-uv';

describe('uvToWorld', () => {
  it('maps 0.5,0.5 to the origin', () => {
    expect(uvToWorld(0.5, 0.5)).toEqual({ x: 0, z: 0 });
  });
  it('spans the configured map size', () => {
    expect(uvToWorld(0, 0)).toEqual({ x: -EXPLORE_MAP_SIZE / 2, z: -EXPLORE_MAP_SIZE / 2 });
    expect(uvToWorld(1, 1)).toEqual({ x: EXPLORE_MAP_SIZE / 2, z: EXPLORE_MAP_SIZE / 2 });
  });
});