import { describe, expect, it } from 'vitest';

import { COVER_SPECS, type CoverKind } from '../../../src/engine/core/covers/cover-kind';
import { coverVars } from '../../../src/engine/stages/covers/cover-vars';
import { cutFires } from '../../../src/engine/stages/covers/cut-fires';

const OFF = { paper: ['--cover-y', 100, -100], shatter: ['--cover-draw', 1, 1], tunnel: ['--cover-r', 150, 150] } as const;

describe('coverVars', () => {
  for (const kind of ['paper', 'shatter', 'tunnel'] as const) {
    const [key, start, end] = OFF[kind];
    it(`${kind} is off screen at the ends and covers fully at swapAt`, () => {
      expect(coverVars(kind, COVER_SPECS[kind].swapAt)[key]).toBeCloseTo(0);
      expect(coverVars(kind, 0)[key]).toBe(start);
      expect(coverVars(kind, 1)[key]).toBe(end);
    });
  }

  it('shatter swaps at 0.3 and draws in over [0, 0.3]', () => {
    expect(COVER_SPECS.shatter.swapAt).toBe(0.3);
    expect(coverVars('shatter', 0.15)['--cover-draw']).toBeCloseTo(0.5);
  });

  it('always writes --cover-t', () => {
    for (const kind of Object.keys(COVER_SPECS) as CoverKind[]) expect(coverVars(kind, 0.3)['--cover-t']).toBe(0.3);
  });
});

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
