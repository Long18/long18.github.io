import type { Object3D } from 'three';

import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';

export type WorldSetContext = {
  snapshot: ContentSnapshot;
  tier: 'high' | 'medium' | 'low';
  reducedMotion: boolean;
  /** The world's paper ground; a set that paints its own full-screen scene may hide it. */
  ground?: { visible: boolean };
  /** The world camera (in the scene graph); children follow it like screen-space layers. */
  camera?: Object3D;
  /** The canvas clear alpha (1 by default); a set at 0 lets the page under the canvas show where it draws nothing. */
  clear?: { alpha: number };
};

/** A stage's 3D subject. Built once on first show, kept while the world lives, hidden when another stage shows. */
export type WorldSet = {
  /** Everything the set draws, parented under one root at the world origin. */
  root: Object3D;
  /** Per frame: local progress `t`, seconds `time` (0 under reduced motion), gate hold 0..1, smoothed scroll speed. Mutate only; never allocate. */
  update(t: number, time: number, hold: number, speed?: number): void;
  /** Called when the set is shown or hidden; layers hung on the camera follow it here. */
  shown?(shown: boolean): void;
  /** Release every geometry, material, texture and listener the set made. */
  dispose(): void;
};

/** Each `sets/<stage-id>/<stage-id>-set.ts` default-exports one of these. */
export type WorldSetFactory = { stageId: string; build(ctx: WorldSetContext): WorldSet };
