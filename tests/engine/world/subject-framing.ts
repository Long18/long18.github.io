import { PerspectiveCamera, Vector3 } from 'three';

import type { CameraShot } from '../../../src/engine/world/camera-shot';

export type Viewport = { w: number; h: number; wide: boolean };

export type ScreenRect = { left: number; top: number; right: number; bottom: number };

/** DOM panel occluders from `content-layer.css` (approximate px). */
export function viewportFreeArea(vp: Viewport): ScreenRect {
  if (vp.wide) {
    const panel = Math.min(404, vp.w * 0.32) + 40;
    const top = Math.max(96, vp.h * 0.16) + 48;
    const bottom = vp.h - 120;
    return { left: 32, top, right: vp.w - panel, bottom };
  }
  const top = Math.max(96, vp.h * 0.12) + 72;
  const bottom = vp.h - Math.max(220, vp.h * 0.28);
  return { left: 24, top, right: vp.w - 24, bottom };
}

function cameraFrom(shot: CameraShot, vp: Viewport): PerspectiveCamera {
  const cam = new PerspectiveCamera(shot.fov, vp.w / vp.h, 0.1, 200);
  cam.position.set(shot.position[0], shot.position[1], shot.position[2]);
  cam.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  cam.updateMatrixWorld();
  return cam;
}

function toScreen(cam: PerspectiveCamera, vp: Viewport, p: Vector3): { x: number; y: number } {
  const ndc = p.clone().project(cam);
  return { x: (ndc.x * 0.5 + 0.5) * vp.w, y: (-ndc.y * 0.5 + 0.5) * vp.h };
}

/** Project the focal center and a vertical span used to assert Q11. */
export function projectFocal(
  shot: CameraShot,
  vp: Viewport,
  center: { x: number; y: number; z: number },
  halfHeight = 0.55,
): { cx: number; cy: number; top: number; bottom: number } {
  const cam = cameraFrom(shot, vp);
  const c = new Vector3(center.x, center.y, center.z);
  const top = toScreen(cam, vp, c.clone().add(new Vector3(0, halfHeight, 0)));
  const bottom = toScreen(cam, vp, c.clone().add(new Vector3(0, -halfHeight, 0)));
  const mid = toScreen(cam, vp, c);
  return { cx: mid.x, cy: mid.y, top: top.y, bottom: bottom.y };
}