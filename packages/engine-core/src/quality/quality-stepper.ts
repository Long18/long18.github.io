import type { QualityTier } from './quality-manager';

const WINDOW = 60;
const SLOW_MS = 22;
const FAST_MS = 12;
const COOLDOWN = 180;

const TIER_ORDER: QualityTier[] = ['low', 'medium', 'high'];

function tierIndex(tier: QualityTier): number {
  return TIER_ORDER.indexOf(tier);
}

function stepDown(tier: QualityTier): QualityTier {
  return TIER_ORDER[Math.max(0, tierIndex(tier) - 1)];
}

function stepUp(tier: QualityTier): QualityTier {
  return TIER_ORDER[Math.min(TIER_ORDER.length - 1, tierIndex(tier) + 1)];
}

export type QualityStepper = {
  sample: (frameMs: number) => QualityTier;
  tier: () => QualityTier;
};

export function createQualityStepper({
  initial,
}: {
  initial: QualityTier;
}): QualityStepper {
  let tier = initial;
  const samples: number[] = [];
  let cooldownRemaining = 0;

  const sample = (frameMs: number): QualityTier => {
    if (cooldownRemaining > 0) {
      cooldownRemaining -= 1;
      return tier;
    }

    samples.push(frameMs);
    if (samples.length > WINDOW) {
      samples.shift();
    }

    if (samples.length < WINDOW) {
      return tier;
    }

    let sum = 0;
    for (const value of samples) {
      sum += value;
    }
    const average = sum / WINDOW;

    let next = tier;
    if (average > SLOW_MS) {
      next = stepDown(tier);
    } else if (average < FAST_MS) {
      next = stepUp(tier);
    }

    if (next !== tier) {
      tier = next;
      samples.length = 0;
      cooldownRemaining = COOLDOWN;
    }

    return tier;
  };

  const tierSnapshot = (): QualityTier => tier;

  return { sample, tier: tierSnapshot };
}