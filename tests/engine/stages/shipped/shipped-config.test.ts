import { describe, expect, it } from 'vitest';

import { getShippedConfig } from '../../../../src/engine/stages/shipped/shipped-config';

describe('shipped config', () => {
  it('disables subject-slot framing on the camera', () => {
    expect(getShippedConfig('high').camera.frameSubject).toBe(false);
  });
});