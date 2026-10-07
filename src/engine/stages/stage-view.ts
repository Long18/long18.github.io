import type { Object3D, Scene } from 'three';

import type { CameraPath } from '../camera/camera-path';
import type { GradeLook } from '../render/grade-config';

export type StageCamera = {
  path: CameraPath;
  designAspect: number;
  designFov: number;
  /** When false, the director keeps the path camera and clears view offset (map, tunnel flight). */
  frameSubject?: boolean;
  /** Overrides auto-measure from the stage root after build (Port-normalised radius 1). */
  subjectRadius?: number;
};

export type SubjectMeasure = Object3D | readonly Object3D[];

export type StageViewLook = number | GradeLook;

/** Rule: enter plus a full scrub must leave the stage in its end state. */
export type StageView<Ctx> = {
  build: (ctx: Ctx, signal: AbortSignal) => void | Promise<void>;
  enter: () => void;
  scrub: (t: number) => void;
  update: (dt: number, speed: number) => void;
  teardown: () => void;
  /** Drop input that would swallow scroll after the visitor leaves. */
  leave?: () => void;
  camera?: StageCamera;
  hold?: (p: number) => void;
  holdCancel?: () => void;
  holdLook?: (p: number) => void;
  /** Normalised pointer in NDC (−1…1). Gate hand and similar subjects. */
  pointer?: (x: number, y: number) => void;
  /** Objects drawn after the frost pass (hand, years line, …). */
  mountFront?: (front: Scene) => void;
  /** Scroll or hold grade amount, or a full grade look for the grade pass. */
  look?: StageViewLook;
  /** Objects the visitor can hover, drag and poke. */
  pickables?: () => Object3D[];
  poke?: (id: string) => void;
  /** Assembly Port would pass to `fit()`; measured once after build, not per frame. */
  subject?: () => SubjectMeasure;
  /** Runs after the path camera. Explore owns pan and zoom this way. */
  driveCamera?: (camera: import('three').PerspectiveCamera) => void;
};