import type { CameraPath } from '../../camera/camera-path';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';

const ENTRY_SPAN_S = 5.4;

function beatEnd(seconds: number): number {
  return Math.min(1, seconds / ENTRY_SPAN_S);
}

export type ExploreBeatWindows = {
  framing: { from: number; to: number };
  rim: { from: number; to: number };
  ringFade: { from: number; to: number };
  columnGrow: { from: number; to: number };
  ripples: { from: number; to: number };
};

export type ExploreCamera = {
  path: CameraPath;
  designAspect: number;
  designFov: number;
  frameSubject: false;
};

export type ExploreConfig = {
  beats: ExploreBeatWindows;
  map: {
    height: number;
    aspect: number;
    fromStage4Framing: number;
    viewHalfHeight: number;
    zoomMinHalfHeight: number;
  };
  markers: {
    haloScreenPx: number;
    coreRatio: number;
  };
  ripples: {
    count: number;
    everyS: number;
    lifeS: number;
    periodS: number;
    growth: number;
    maxOpacity: number;
  };
  rim: { maxInsetShare: number };
  plaza: { meetU: number; meetV: number; ringHalf: number };
  camera: ExploreCamera;
};

const TAN_HALF_FOV = Math.tan((30 * Math.PI) / 360);
const VIEW_HALF = 5;
const Z_FULL = VIEW_HALF / TAN_HALF_FOV;
const Z_ENTRY = (VIEW_HALF * 1.04 * 2.2) / TAN_HALF_FOV;

const BASE: ExploreConfig = {
  beats: {
    framing: { from: 0, to: beatEnd(2.4) },
    rim: { from: 0, to: beatEnd(2) },
    ringFade: { from: 0, to: beatEnd(1) },
    columnGrow: { from: 0, to: beatEnd(2) },
    ripples: { from: beatEnd(2), to: 1 },
  },
  map: {
    height: 10,
    aspect: 16 / 9,
    fromStage4Framing: 1.04 * 2.2,
    viewHalfHeight: VIEW_HALF,
    zoomMinHalfHeight: 2.5,
  },
  markers: {
    haloScreenPx: 30,
    coreRatio: 0.4,
  },
  ripples: {
    count: 3,
    everyS: 1.8,
    lifeS: 1.4,
    periodS: 5.4,
    growth: 2.8,
    maxOpacity: 0.5,
  },
  rim: { maxInsetShare: 0.018 },
  plaza: { meetU: 0.5, meetV: 0.505, ringHalf: 1 },
  camera: {
    designAspect: 16 / 9,
    designFov: 30,
    frameSubject: false,
    path: [
      { t: 0, position: [-0.2, 0, Z_ENTRY], target: [-0.26, 0, 0] },
      { t: beatEnd(2.4), position: [-0.2, 0, Z_FULL], target: [-0.26, 0, 0] },
      { t: 1, position: [-0.2, 0, Z_FULL], target: [-0.26, 0, 0] },
    ],
  },
};

const LOW_OVERRIDE: Record<string, unknown> = {
  ripples: { count: 0 },
};

export function getExploreConfig(tier: QualityTier): ExploreConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const exploreConfigBase = BASE;