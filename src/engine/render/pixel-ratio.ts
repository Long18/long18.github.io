import type { QualityTier } from '../core/quality/quality-manager';

import { PIXEL_RATIO_TIER_CAP } from './render-config';

export function pixelRatioFor(
  devicePixelRatio: number,
  tier: QualityTier,
  scale = 1,
): number {
  const cap = PIXEL_RATIO_TIER_CAP[tier];
  return Math.min(devicePixelRatio, cap) * scale;
}