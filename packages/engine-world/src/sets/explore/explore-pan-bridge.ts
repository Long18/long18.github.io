import type { CameraShot } from '@long18/engine-world/camera-shot';
import type { Pan } from '@long18/stages/explore/explore-pan';

export type ExplorePanBridge = {
  pan: Pan;
  bounds: { w: number; h: number };
  shot: CameraShot;
};

/** Filled by the explore stage each frame so the set can raycast picks. */
export const explorePanBridgeRef = { current: null as ExplorePanBridge | null };