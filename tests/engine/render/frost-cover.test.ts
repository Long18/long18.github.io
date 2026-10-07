import { describe, expect, it } from 'vitest';

import type { EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import { frostCoversPixel } from '../../../src/engine/render/passes/frost-drive';
import { frostRequested } from '../../../src/engine/render/passes/pass-chain-policy';

const snap = (phase: EngineSnapshot['phase'], shown = false): EngineSnapshot =>
  ({ phase, gate: shown ? { shown: true } : null }) as EngineSnapshot;

describe('frost cover', () => {
  it('grows from the centre: nothing at 0, the frame at 1', () => {
    expect(frostCoversPixel(0, 0)).toBe(false);
    expect(frostCoversPixel(0.2, 0)).toBe(true);
    expect(frostCoversPixel(0.2, 0.8)).toBe(false);
    expect(frostCoversPixel(1, 1)).toBe(true);
  });

  it('runs during the loader and the gate', () => {
    expect(frostRequested(snap('loading'))).toBe(true);
    expect(frostRequested(snap('gate', true))).toBe(true);
    expect(frostRequested(snap('running'))).toBe(false);
  });
});
