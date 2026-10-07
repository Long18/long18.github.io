import {
  DEFAULT_DESIGN_ASPECT,
  DEFAULT_DESIGN_FOV,
} from '../../camera/camera-config';
import type { CameraPath } from '../../camera/camera-path';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';
import type { StageCamera } from '../stage-view';

const FRAMED_BASE_Z = 5;
const FRAMED_DOLLY = 0.12;

/** Normalized scrub windows for §4 beats (loading → ready → drawing → complete). */
export type PressStartBeatWindows = {
  loading: { from: number; to: number };
  ready: { from: number; to: number };
  drawing: { from: number; to: number };
  complete: { from: number; to: number };
};

export type PressStartConfig = {
  beats: PressStartBeatWindows;
  hand: {
    riseS: number;
    dropS: number;
    easePerFrame: number;
    dropViewportShare: number;
  };
  complete: {
    durationS: number;
    handDropS: number;
    frostMeltS: number;
    paperFillS: number;
  };
  particles: { count: number };
  frost: { planeSize: number };
};

const BASE: PressStartConfig = {
  beats: {
    loading: { from: 0, to: 0.1 },
    ready: { from: 0.1, to: 0.28 },
    drawing: { from: 0.28, to: 0.55 },
    complete: { from: 0.55, to: 1 },
  },
  hand: {
    riseS: 0.9,
    dropS: 0.9,
    easePerFrame: 0.2,
    dropViewportShare: 0.6,
  },
  complete: {
    durationS: 3.5,
    handDropS: 0.9,
    frostMeltS: 3.5,
    paperFillS: 1.4,
  },
  particles: { count: 48 },
  frost: { planeSize: 4 },
};

const LOW_OVERRIDE: Record<string, unknown> = {
  particles: { count: 12 },
};

export function getPressStartConfig(tier: QualityTier): PressStartConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const pressStartConfigBase = BASE;

const pressStartCameraPath: CameraPath = [
  { t: 0, position: [0, -2.0, 3.6], target: [0, -2.15, 0] },
  { t: 0.55, position: [0, 0.05, FRAMED_BASE_Z * 1.04], target: [0, 0.05, 0] },
  { t: 0.95, position: [0, -1.15, 3.75], target: [0, -1.35, 0] },
  {
    t: 1,
    position: [0, -1.45, FRAMED_BASE_Z * (1 - FRAMED_DOLLY)],
    target: [0, -1.55, 0],
  },
];

export const pressStartCamera: StageCamera = {
  path: pressStartCameraPath,
  designAspect: DEFAULT_DESIGN_ASPECT,
  designFov: DEFAULT_DESIGN_FOV,
  // Port keeps the fingertip at the centre until the pointer moves. Framing the
  // whole hand back into the ring cancels that hold.
  frameSubject: false,
};