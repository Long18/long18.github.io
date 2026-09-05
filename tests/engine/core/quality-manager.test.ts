import { describe, expect, it } from 'vitest';
import { resolveInitialQuality } from '../../../src/engine/core/quality/quality-manager';

describe('resolveInitialQuality', () => {
  it('chooses low when save data or reduced motion is on', () => {
    expect(
      resolveInitialQuality({
        prefersReducedMotion: true,
        saveData: false,
        deviceMemoryGb: 16,
        hardwareConcurrency: 12,
      }),
    ).toEqual({ tier: 'low', pixelRatioCap: 1 });

    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
        saveData: true,
        deviceMemoryGb: 16,
        hardwareConcurrency: 12,
      }),
    ).toEqual({ tier: 'low', pixelRatioCap: 1 });
  });

  it('chooses low on weak device signals', () => {
    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
        deviceMemoryGb: 2,
        hardwareConcurrency: 8,
      }),
    ).toEqual({ tier: 'low', pixelRatioCap: 1 });

    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
        deviceMemoryGb: 8,
        hardwareConcurrency: 2,
      }),
    ).toEqual({ tier: 'low', pixelRatioCap: 1 });
  });

  it('chooses high only when memory and cores are both strong', () => {
    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
        deviceMemoryGb: 8,
        hardwareConcurrency: 8,
      }),
    ).toEqual({ tier: 'high', pixelRatioCap: 2 });
  });

  it('defaults to medium when signals are missing or middling', () => {
    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
      }),
    ).toEqual({ tier: 'medium', pixelRatioCap: 1.5 });

    expect(
      resolveInitialQuality({
        prefersReducedMotion: false,
        deviceMemoryGb: 6,
        hardwareConcurrency: 6,
      }),
    ).toEqual({ tier: 'medium', pixelRatioCap: 1.5 });
  });
});