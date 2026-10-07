import type { CameraPath } from '../../camera/camera-path';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';

export type ShippedBeatWindows = {
  arrival: { from: number; to: number };
  featuredThirds: [number, number, number];
  settle: { from: number; to: number };
  rays: { from: number; to: number };
};

export type ShippedCamera = {
  path: CameraPath;
  designAspect: number;
  designFov: number;
  frameSubject: false;
};

export type ShippedConfig = {
  beats: ShippedBeatWindows;
  panes: { front: number; back: number; zCamera: number };
  dust: { count: number };
  rays: { maxStrength: number };
  camera: ShippedCamera;
};

const BASE: ShippedConfig = {
  beats: {
    arrival: { from: 0, to: 0.15 },
    featuredThirds: [0.15, 0.38, 0.62],
    settle: { from: 0.85, to: 1 },
    rays: { from: 0.05, to: 0.4 },
  },
  panes: { front: 7, back: 9, zCamera: 8 },
  dust: { count: 150 },
  rays: { maxStrength: 0.12 },
  camera: {
    designAspect: 16 / 9,
    designFov: 30,
    frameSubject: false,
    path: [
      { t: 0, position: [0, 0, 8], target: [0, 0, 0] },
      { t: 1, position: [0, 0, 8], target: [0, 0, 0] },
    ],
  },
};

const LOW_OVERRIDE: Record<string, unknown> = {
  dust: { count: 50 },
  panes: { back: 3 },
};

export function getShippedConfig(tier: QualityTier): ShippedConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const shippedConfigBase = BASE;