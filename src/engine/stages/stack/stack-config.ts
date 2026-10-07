import type { CameraPath } from '../../camera/camera-path';
import type { SkillGroup } from './stack-data';
import { DEFAULT_DESIGN_ASPECT, DEFAULT_DESIGN_FOV } from '../../camera/camera-config';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';

export type StackBeatWindows = {
  headline: { from: number; to: number };
  card: { from: number; to: number };
  coins: { from: number; to: number };
  backdropDim: { from: number; to: number };
  orbitTuck: { from: number; to: number };
  embersFade: { from: number; to: number };
};

export type StackOrbitConfig = {
  radius: number;
  tilt: [number, number];
  direction: 1 | -1;
};

export type StackCameraConfig = {
  path: CameraPath;
  designAspect: number;
  designFov: number;
  /** Port `tunnel: true` draws its own rings; DOM slot framing still applies (no `view` camera). */
  frameSubject?: boolean;
  /** Port `fit()` unit sphere for slot distance when set. */
  subjectRadius?: number;
};

export type StackConfig = {
  beats: StackBeatWindows;
  camera: StackCameraConfig;
  orbits: Record<SkillGroup, StackOrbitConfig>;
  coinRadius: number;
  coinPopDuration: number;
  tunnel: {
    ringCount: number;
    sheetCount: number;
    zFar: number;
    zNear: number;
    baseSpeed: number;
  };
  embers: { count: number };
  workshop: { scale: number; offsetY: number };
};

const BASE: StackConfig = {
  beats: {
    headline: { from: 0, to: 0.2 },
    card: { from: 0.2, to: 0.2 },
    coins: { from: 0.25, to: 0.7 },
    backdropDim: { from: 0.55, to: 0.7 },
    orbitTuck: { from: 0.9, to: 0.97 },
    embersFade: { from: 0.6, to: 0.95 },
  },
  camera: {
    designAspect: DEFAULT_DESIGN_ASPECT,
    designFov: DEFAULT_DESIGN_FOV,
    frameSubject: true,
    /** Port `fit()` unit sphere; `workshop.scale` is visual-only for camera distance. */
    subjectRadius: 1,
    path: [
      { t: 0, position: [0.12, 0.05, 4.6], target: [0, 0, 0] },
      { t: 1, position: [0.18, 0.1, 4.2], target: [0.06, -0.04, 0] },
    ],
  },
  orbits: {
    engine: { radius: 0.48, tilt: [0.42, 0.1], direction: 1 },
    language: { radius: 0.66, tilt: [-0.28, -0.12], direction: -1 },
    tool: { radius: 0.84, tilt: [0.16, 0.22], direction: 1 },
  },
  coinRadius: 0.15,
  coinPopDuration: 0.45,
  tunnel: {
    ringCount: 8,
    sheetCount: 4,
    zFar: -20,
    zNear: 4.2,
    baseSpeed: 1.5,
  },
  embers: { count: 40 },
  workshop: { scale: 0.5, offsetY: -0.12 },
};

const LOW_OVERRIDE: Record<string, unknown> = {
  tunnel: { ringCount: 4, sheetCount: 2 },
  embers: { count: 16 },
};

export function getStackConfig(tier: QualityTier): StackConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const stackConfigBase = BASE;