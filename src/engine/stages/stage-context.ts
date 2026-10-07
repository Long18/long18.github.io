import type { Group, Object3D, PerspectiveCamera, Texture } from 'three';

import type { AssetModelId, AssetTextureId } from '../assets/asset-urls';
import type { QualityTier } from '../core/quality/quality-manager';
import type { DisposalTracker } from './disposal-tracker';

export type StageAssets = {
  model: (id: AssetModelId) => Promise<Object3D>;
  texture: (id: AssetTextureId) => Promise<Texture>;
};

/** Palette as hex strings, read once from the design tokens (D27). */
/** Updated by the scene director each frame; stages read only. */
export type SubjectFrameDistance = { value: number };

export type StagePalette = {
  ink: string;
  inkRaised: string;
  paper: string;
  paperSunk: string;
  accentSoft: string;
  accent: string;
  accentStrong: string;
  signal: string;
};

/**
 * What a stage view gets in `build`. A stage adds its objects under `root` only;
 * the scene director owns the scene, shows and hides roots, and renders.
 */
export type StageContext = {
  root: Group;
  camera: PerspectiveCamera;
  tier: QualityTier;
  reducedMotion: boolean;
  narrow: boolean;
  palette: StagePalette;
  tracker: DisposalTracker;
  subjectFrameDistance: SubjectFrameDistance;
  assets?: StageAssets;
};
