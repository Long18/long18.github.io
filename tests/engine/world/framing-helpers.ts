import { PerspectiveCamera, Vector3 } from 'three';

import type { CameraShot } from '../../../src/engine/world/camera-shot';

const EDGE_X = 20;
const PANEL_W = 404;
const CONTENT_TOP = 92;
const CONTENT_BOTTOM = 152;
const DOCK_H = 56;
const HEADLINE_SIDE_VW = 0.06;

export type ScreenRect = { left: number; top: number; right: number; bottom: number };

export type ProjectedBox = { minX: number; maxX: number; minY: number; maxY: number };

/** DOM safe zones from content-layer.css and scene__headline (no runtime DOM). */
export function freeAreaRect(width: number, height: number): ScreenRect {
  const narrow = width < 768;
  const left = narrow
    ? EDGE_X
    : Math.max(PANEL_W + EDGE_X, width * HEADLINE_SIDE_VW + 200);
  const top = narrow ? Math.max(height * 0.12, 88) + 100 : Math.max(CONTENT_TOP, height * 0.16 + 96);
  const bottomReserve = CONTENT_BOTTOM + DOCK_H + EDGE_X;
  return { left, top, right: width - EDGE_X, bottom: height - bottomReserve };
}

const corner = new Vector3();

function corners(center: Vector3, half: Vector3): Vector3[] {
  const out: Vector3[] = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        out.push(
          corner.set(center.x + sx * half.x, center.y + sy * half.y, center.z + sz * half.z).clone(),
        );
      }
    }
  }
  return out;
}

export function projectSubjectBox(
  shot: CameraShot,
  width: number,
  height: number,
  center: Vector3,
  half: Vector3,
): ProjectedBox {
  const camera = new PerspectiveCamera(shot.fov, width / height, 0.1, 200);
  camera.position.set(shot.position[0], shot.position[1], shot.position[2]);
  camera.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const ndc = new Vector3();
  for (const p of corners(center, half)) {
    ndc.copy(p).project(camera);
    const px = (ndc.x * 0.5 + 0.5) * width;
    const py = (-ndc.y * 0.5 + 0.5) * height;
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
  }
  return { minX, maxX, minY, maxY };
}

export function assertSubjectFramed(
  box: ProjectedBox,
  free: ScreenRect,
  minHeightShare = 1 / 3,
): void {
  const cx = (box.minX + box.maxX) * 0.5;
  const cy = (box.minY + box.maxY) * 0.5;
  const freeH = free.bottom - free.top;
  const boxH = box.maxY - box.minY;
  if (cx < free.left || cx > free.right || cy < free.top || cy > free.bottom) {
    throw new Error(`subject centre (${cx.toFixed(0)},${cy.toFixed(0)}) outside free area`);
  }
  if (boxH < freeH * minHeightShare) {
    throw new Error(`subject height ${boxH.toFixed(0)}px < ${(freeH * minHeightShare).toFixed(0)}px`);
  }
  if (box.maxX < free.left || box.minX > free.right || box.maxY < free.top || box.minY > free.bottom) {
    throw new Error('subject box does not overlap the free area');
  }
}