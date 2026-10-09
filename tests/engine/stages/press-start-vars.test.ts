import { describe, expect, it } from 'vitest';

import { pressStartVars } from '../../../src/engine/stages/press-start/press-start-vars';

describe('press-start vars', () => {
  it('is fully in at the end', () => {
    expect(pressStartVars(1)).toEqual({ '--name-in': 1, '--crew-in': 1 });
  });
  it('is complete at t=0 because the gate screen is shown at t=0', () => {
    expect(pressStartVars(0)).toEqual({ '--name-in': 1, '--crew-in': 1 });
  });
});
