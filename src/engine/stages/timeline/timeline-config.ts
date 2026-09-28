import type { CameraKeyframe } from '../../camera/camera-path';
import { DEFAULT_DESIGN_ASPECT, DEFAULT_DESIGN_FOV } from '../../camera/camera-config';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';

export type TimelineBeatWindows = {
  lightScene: { from: number; to: number };
  headline: { from: number; to: number };
  entryFrom: number;
  entryTo: number;
  mapFadeIn: { from: number; to: number };
  cloudFly: { from: number; to: number };
  cloudThin: { from: number; to: number };
  yearsHide: number;
  rigFade: { from: number; to: number };
};

export type TimelineConfig = {
  beats: TimelineBeatWindows;
  camera: {
    designAspect: number;
    designFov: number;
    keyframes: CameraKeyframe[];
  };
  map: { z: number; endZoom: number; coverPad: number; introS: number };
  clouds: {
    flyDistance: number;
    layerZs: number[];
    layerCounts: number[];
    seed: number;
  };
  entryCount: number;
  years: { popS: number };
};

const BASE: TimelineConfig = {
  beats: {
    lightScene: { from: 0, to: 0.1 },
    headline: { from: 0, to: 0.1 },
    entryFrom: 0.1,
    entryTo: 0.9,
    mapFadeIn: { from: 0, to: 0.1 },
    cloudFly: { from: 0, to: 0.9 },
    cloudThin: { from: 0.2, to: 0.85 },
    yearsHide: 0.93,
    rigFade: { from: 0.85, to: 1 },
  },
  camera: {
    designAspect: DEFAULT_DESIGN_ASPECT,
    designFov: DEFAULT_DESIGN_FOV,
    keyframes: [
      { t: 0, position: [0, 0, 0], target: [0, 0, -1] },
      { t: 1, position: [0, 0, 0], target: [0, 0, -1] },
    ],
  },
  map: { z: -40, endZoom: 2.2, coverPad: 1.04, introS: 1.2 },
  clouds: {
    flyDistance: 30,
    layerZs: [-1.5, -3, -5, -7, -9.5, -12, -15, -18, -21, -24, -27.5, -31, -34, -37, -40, -43, -46],
    layerCounts: [1, 2, 4, 6, 10, 19, 21, 22, 22, 20, 18, 14, 12, 10, 8, 6, 5],
    seed: 4,
  },
  entryCount: 4,
  years: { popS: 0.18 },
};

const LOW_OVERRIDE: Record<string, unknown> = {
  clouds: {
    layerCounts: [1, 1, 2, 3, 5, 8, 9, 10, 10, 9, 8, 6, 5, 4, 3, 2, 2],
  },
};

export function getTimelineConfig(tier: QualityTier): TimelineConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const timelineConfigBase = BASE;