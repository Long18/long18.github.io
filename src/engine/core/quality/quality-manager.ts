export type QualityTier = 'low' | 'medium' | 'high';

export type QualitySignals = {
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
  prefersReducedMotion: boolean;
  saveData?: boolean;
};

export type QualityProfile = {
  tier: QualityTier;
  pixelRatioCap: number;
};

const PIXEL_RATIO_CAP: Record<QualityTier, number> = {
  low: 1,
  medium: 1.5,
  high: 2,
};

export function resolveInitialQuality(signals: QualitySignals): QualityProfile {
  if (signals.prefersReducedMotion || signals.saveData) {
    return { tier: 'low', pixelRatioCap: PIXEL_RATIO_CAP.low };
  }

  const memory = signals.deviceMemoryGb;
  const cores = signals.hardwareConcurrency;

  const weakDevice =
    (memory !== undefined && memory < 4) || (cores !== undefined && cores < 4);
  if (weakDevice) {
    return { tier: 'low', pixelRatioCap: PIXEL_RATIO_CAP.low };
  }

  const strongDevice =
    memory !== undefined &&
    memory >= 8 &&
    cores !== undefined &&
    cores >= 8;
  if (strongDevice) {
    return { tier: 'high', pixelRatioCap: PIXEL_RATIO_CAP.high };
  }

  return { tier: 'medium', pixelRatioCap: PIXEL_RATIO_CAP.medium };
}