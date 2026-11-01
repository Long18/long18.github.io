import { describe, expect, it } from 'vitest';

import { cutFires } from '../../../src/engine/stages/covers/cut-fires';

describe('cutFires', () => {
  it('fires when core leaves a stage with the cut cover', () => {
    expect(cutFires(3, 4)).toBe(true);
    expect(cutFires(0, 4)).toBe(false);
    expect(cutFires(4, 2)).toBe(true);
    expect(cutFires(2, 3)).toBe(false);
    expect(cutFires(3, 3)).toBe(false);
    expect(cutFires(null, 4)).toBe(false);
  });
});
