import { Object3D, PerspectiveCamera, Vector3 } from 'three';

/** Port stack.js `backdropStack` layer: `{ depth: 14, anchor: 'cover', parallax: 0.02 }`. */
export const STACK_TUNNEL_BACKDROP_DEPTH = 14;
export const STACK_TUNNEL_BACKDROP_PARALLAX = 0.02;

const corner = new Vector3();
const cameraWorld = new Vector3();

function viewRectAt(camera: PerspectiveCamera, distance: number) {
  corner.set(-1, -1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  const x0 = corner.x;
  const y0 = corner.y;
  corner.set(1, 1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  return { x0, y0, x1: corner.x, y1: corner.y };
}

function coverPlaneSize(viewW: number, viewH: number, artAspect: number, parallax: number) {
  const room = 1 + 2 * parallax;
  const fit = Math.max((viewW * room) / artAspect, viewH * room);
  return { pw: fit * artAspect, ph: fit };
}

export type PoseStackTunnelBackdropInput = {
  camera: PerspectiveCamera;
  mesh: Object3D;
  artAspect: number;
  subjectFrameDistance?: number;
  rigX?: number;
  rigY?: number;
  magnify?: number;
};

/** Port `vfx.js` centre term; prefer the director's framing distance when it is published. */
export function stackBackdropCentreDistance(
  camera: PerspectiveCamera,
  subjectFrameDistance?: number,
): number {
  if (subjectFrameDistance != null && subjectFrameDistance > 1e-3) {
    return subjectFrameDistance;
  }
  camera.updateMatrixWorld();
  return camera.getWorldPosition(cameraWorld).length();
}

/** Sizes and places the plane in camera-local space at `depth` behind the view centre. */
export function poseStackTunnelBackdrop(input: PoseStackTunnelBackdropInput): void {
  const { camera, mesh, artAspect } = input;
  const rigX = input.rigX ?? 0;
  const rigY = input.rigY ?? 0;
  const magnify = input.magnify ?? 1;
  const subjectFrameDistance = input.subjectFrameDistance;

  camera.updateMatrixWorld();
  const distance =
    stackBackdropCentreDistance(camera, subjectFrameDistance) + STACK_TUNNEL_BACKDROP_DEPTH;
  const r = viewRectAt(camera, distance);
  const viewW = r.x1 - r.x0;
  const viewH = r.y1 - r.y0;
  const { pw, ph } = coverPlaneSize(
    viewW,
    viewH,
    artAspect,
    STACK_TUNNEL_BACKDROP_PARALLAX,
  );
  const shiftX = -rigX * STACK_TUNNEL_BACKDROP_PARALLAX * viewW;
  const shiftY = rigY * STACK_TUNNEL_BACKDROP_PARALLAX * viewH;
  const mx = (r.x0 + r.x1) / 2;
  const my = (r.y0 + r.y1) / 2;

  mesh.scale.set(pw * magnify, ph * magnify, 1);
  mesh.position.set(mx + shiftX * magnify, my + shiftY * magnify, -distance);
}