import type { QualityTier } from '../../core/quality/quality-manager';
import type { StagePalette } from '../../stages/stage-context';

import type { ParticleKind } from './particle-kind';

export type ParticleConfig = {
  count: number;
  low: { count: number };
  box: [number, number, number];
  centre: [number, number, number];
  size: [number, number];
  swirl: number;
  drift: [number, number, number];
  rise: number;
  opacity: number;
  seed: number;
  colorKey: keyof StagePalette;
};

export const DEFAULT_PARTICLE_CONFIG: Record<ParticleKind, ParticleConfig> = {
  spark: {
    count: 70,
    low: { count: 35 },
    box: [1, 1, 1],
    centre: [0, 0, 0],
    size: [0.006, 0.013],
    swirl: 0.12,
    drift: [-0.012, 0.01, 0],
    rise: 0.02,
    opacity: 1,
    seed: 11,
    colorKey: 'accent',
  },
  petal: {
    count: 200,
    low: { count: 100 },
    box: [5, 3, 2.5],
    centre: [0, 0, 0],
    size: [0.04, 0.08],
    swirl: 0.12,
    drift: [-0.25, -0.12, 0],
    rise: 0,
    opacity: 1,
    seed: 1,
    colorKey: 'paper',
  },
  dust: {
    count: 150,
    low: { count: 75 },
    box: [1, 1, 1],
    centre: [0, 0, 0],
    size: [0.01, 0.026],
    swirl: 0.05,
    drift: [0.004, 0.008, 0],
    rise: 0.01,
    opacity: 0.9,
    seed: 3,
    colorKey: 'accentStrong',
  },
  ember: {
    count: 40,
    low: { count: 20 },
    box: [4.6, 4, 5],
    centre: [0, 0, -1],
    size: [0.015, 0.035],
    swirl: 0.06,
    drift: [0, 0, 0],
    rise: 0.22,
    opacity: 1,
    seed: 9,
    colorKey: 'accent',
  },
};

export function resolveParticleConfig(
  config: ParticleConfig,
  tier: QualityTier,
): ParticleConfig & { count: number } {
  const count = tier === 'low' ? config.low.count : config.count;
  return { ...config, count };
}