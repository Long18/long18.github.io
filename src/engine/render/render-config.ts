import type { QualityTier } from '../core/quality/quality-manager';

/** Pixel-ratio caps per quality tier (rendering spec §5). */
export const PIXEL_RATIO_TIER_CAP: Record<QualityTier, number> = {
  high: 2,
  medium: 1.75,
  low: 1.5,
};