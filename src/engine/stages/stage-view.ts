import type { Object3D } from 'three';

import type { CameraPath } from '../camera/camera-path';

export type StageCamera = {
  path: CameraPath;
  designAspect: number;
  designFov: number;
};

/** Rule: enter plus a full scrub must leave the stage in its end state. */
export type StageView<Ctx> = {
  build: (ctx: Ctx, signal: AbortSignal) => void | Promise<void>;
  enter: () => void;
  scrub: (t: number) => void;
  update: (dt: number, speed: number) => void;
  teardown: () => void;
  camera?: StageCamera;
  hold?: (p: number) => void;
  holdCancel?: () => void;
  holdLook?: (p: number) => void;
  /** Objects the visitor can hover, drag and poke. */
  pickables?: () => Object3D[];
  poke?: (id: string) => void;
};