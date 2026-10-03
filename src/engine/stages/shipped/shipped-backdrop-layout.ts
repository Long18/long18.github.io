import { Object3D, PerspectiveCamera, Vector3 } from 'three';

import {
  backdropLayerPlaneSize,
  viewRectAt,
} from '../player/subjects/backdrop-model-subject';

export const SHIPPED_BACKDROP_DEPTH = 14;
export const SHIPPED_BACKDROP_PARALLAX = 0.015;

export type ShippedBackdropCoverInput = {
  viewW: number;
  viewH: number;
  artAspect: number;
  parallax?: number;
};

/** Port `portVfx.backdropStack` cover sizing for `s2-backdrop`. */
export function shippedBackdropCoverSize(
  input: ShippedBackdropCoverInput,
): { pw: number; ph: number } {
  const parallax = input.parallax ?? SHIPPED_BACKDROP_PARALLAX;
  return backdropLayerPlaneSize({
    viewW: input.viewW,
    viewH: input.viewH,
    aspect: input.artAspect,
    anchor: 'cover',
    height: 1,
    parallax,
  });
}

export type PoseShippedBackdropParams = {
  camera: PerspectiveCamera;
  group: Object3D;
  mesh: Object3D;
  artAspect: number;
  reveal?: number;
  rigX?: number;
  rigY?: number;
  magnify?: number;
};

const centre = new Vector3();

/** Follow the camera and size the plane to cover the frustum at `SHIPPED_BACKDROP_DEPTH`. */
export function poseShippedBackdropPlane(params: PoseShippedBackdropParams): void {
  const {
    camera,
    group,
    mesh,
    artAspect,
    reveal = 1,
    rigX = 0,
    rigY = 0,
    magnify = 1,
  } = params;

  camera.updateMatrixWorld();
  const worldPos = centre;
  camera.getWorldPosition(worldPos);
  group.position.copy(worldPos);
  group.quaternion.copy(camera.quaternion);
  if (group.parent) {
    group.parent.updateMatrixWorld(true);
    group.parent.worldToLocal(group.position);
  }

  const originZ = camera.getWorldPosition(centre).length();
  const distance = originZ + SHIPPED_BACKDROP_DEPTH;
  const r = viewRectAt(camera, distance);
  const viewW = r.x1 - r.x0;
  const viewH = r.y1 - r.y0;
  const { pw, ph } = shippedBackdropCoverSize({
    viewW,
    viewH,
    artAspect,
  });
  const shiftX = -rigX * SHIPPED_BACKDROP_PARALLAX * viewW;
  const shiftY = rigY * SHIPPED_BACKDROP_PARALLAX * viewH;
  const mx = (r.x0 + r.x1) / 2;
  const my = (r.y0 + r.y1) / 2;
  void reveal;

  mesh.scale.set(pw * magnify, ph * magnify, 1);
  mesh.position.set(mx + shiftX * magnify, my + shiftY * magnify, -distance);
}