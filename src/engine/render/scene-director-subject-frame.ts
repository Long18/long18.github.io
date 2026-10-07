import { Vector3 } from 'three';
import type { PerspectiveCamera } from 'three';

import {
  distanceForSubjectFrame,
  easeFrameToward,
  framingFovForViewportWidth,
  viewOffsetForFrame,
} from '../camera/framing';
import type { SubjectFrameReader } from './subject-frame-read';

const eye = new Vector3();
const aim = new Vector3();
const delta = new Vector3();

export type SubjectFrameTick = {
  viewportWidth: number;
  viewportHeight: number;
  dt: number;
  reducedMotion: boolean;
  /** Point the stage path looks at; the camera keeps its direction to it. */
  target: readonly [number, number, number];
  /** Bounding-sphere radius of the stage subject in world units. */
  subjectRadius: number;
};

/** Moves the camera along its line to the target so the subject fills the slot, then offsets the view onto it. */
export function tickSubjectFrame(
  camera: PerspectiveCamera,
  reader: SubjectFrameReader,
  { viewportWidth, viewportHeight, dt, reducedMotion, target, subjectRadius }: SubjectFrameTick,
): number {
  reader.current = easeFrameToward(reader.current, reader.goal, dt, reducedMotion);

  const rootW = viewportWidth > 0 ? viewportWidth : 1;
  const sizeH = viewportHeight > 0 ? viewportHeight : 1;
  const fov = framingFovForViewportWidth(rootW);

  const dist = distanceForSubjectFrame(subjectRadius, reader.current.size, sizeH, fov);
  aim.set(...target);
  eye.copy(camera.position);
  delta.copy(eye).sub(aim);
  const span = delta.length();
  if (span > 1e-6) {
    delta.multiplyScalar(dist / span);
    eye.copy(aim).add(delta);
    camera.position.copy(eye);
    camera.lookAt(aim);
  }

  camera.fov = fov;
  const offset = viewOffsetForFrame(reader.current, rootW, sizeH);
  camera.setViewOffset(
    offset.fullWidth,
    offset.fullHeight,
    offset.offsetX,
    offset.offsetY,
    offset.fullWidth,
    offset.fullHeight,
  );
  camera.updateProjectionMatrix();
  return dist;
}
