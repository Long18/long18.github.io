import {
  DEFAULT_DESIGN_ASPECT,
  DEFAULT_DESIGN_FOV,
} from '../../camera/camera-config';
import type { CameraPath } from '../../camera/camera-path';
import type { QualityTier } from '../../core/quality/quality-manager';
import { resolveStageConfig } from '../stage-config';
import type { StageCamera } from '../stage-view';

export type PlayerBeatWindows = {
  handsClose: { from: number; to: number };
  playerAppear: { from: number; to: number };
  playerFaceViewer: { from: number; to: number };
  sparks: { from: number; to: number };
  godRays: { from: number; to: number };
  paperRise: { from: number; to: number };
  exitLook: { from: number; to: number };
};

export type PlayerConfig = {
  beats: PlayerBeatWindows;
  hands: {
    scrubSpan: number;
    tipGap: [number, number];
    tipEnd: number;
    meet: [number, number];
    anglesDeg: [number, number];
    handLenShare: number;
  };
  knight: {
    sizeShare: number;
    cheerAt: number;
  };
  sparks: { count: number; box: [number, number, number] };
  godRays: { maxOpacity: number };
  coins: {
    popAt: readonly number[];
    hideAt: readonly number[];
    orbitRadius: number;
    radius: number;
    spinRadPerSec: number;
  };
  colourSeepSec: number;
};

const BASE: PlayerConfig = {
  beats: {
    handsClose: { from: 0, to: 1 },
    playerAppear: { from: 0.04, to: 0.2 },
    playerFaceViewer: { from: 0, to: 0.3 },
    sparks: { from: 0.25, to: 0.85 },
    godRays: { from: 0.3, to: 1 },
    paperRise: { from: 0.8, to: 1 },
    exitLook: { from: 0.7, to: 0.88 },
  },
  hands: {
    scrubSpan: 0.7,
    tipGap: [0.5, 0.32],
    tipEnd: 0.08,
    meet: [0.1, 0.07],
    anglesDeg: [14, 22],
    handLenShare: 0.2,
  },
  knight: {
    sizeShare: 0.13,
    cheerAt: 0.3,
  },
  sparks: { count: 70, box: [1, 1, 1] },
  godRays: { maxOpacity: 0.32 },
  coins: {
    popAt: [0.1, 0.17, 0.24, 0.31],
    hideAt: [0.4, 0.415, 0.43, 0.445],
    orbitRadius: 0.55,
    radius: 0.08,
    spinRadPerSec: (10 * Math.PI) / 60,
  },
  colourSeepSec: 1.6,
};

const LOW_OVERRIDE: Record<string, unknown> = {
  sparks: { count: 35 },
};

export function getPlayerConfig(tier: QualityTier): PlayerConfig {
  return resolveStageConfig(BASE, LOW_OVERRIDE, tier);
}

export const playerConfigBase = BASE;

const playerCameraPath: CameraPath = [
  { t: 0, position: [0, -0.2, 7.5], target: [0.14, 0, 0] },
  { t: 1, position: [0, 0.15, 6.75], target: [0.14, 0.05, 0] },
];

export const playerCamera: StageCamera = {
  path: playerCameraPath,
  designAspect: DEFAULT_DESIGN_ASPECT,
  designFov: DEFAULT_DESIGN_FOV,
  /** Port `player.js` `view(cam)` fills the canvas; no DOM subject-slot crop. */
  frameSubject: false,
};