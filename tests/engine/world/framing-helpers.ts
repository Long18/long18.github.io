import { PerspectiveCamera, Vector3 } from 'three';

import { effectiveFov, type CameraShot } from '../../../src/engine/world/camera-shot';
import { visibleBeats } from '../../../src/panels/beat-schedule';
import { maxVisibleBeats, slotRect, titleRect } from '../../../src/panels/beat-slots';
import { STAGE_BEATS } from '../../../src/panels/stage-text-beats';

export type ScreenRect = { left: number; top: number; right: number; bottom: number };
export type ProjectedBox = { minX: number; maxX: number; minY: number; maxY: number };

const HUD_TOP = 76;
const DOCK_BAND = 88;

const toRect = (r: { left: number; top: number; width: number; height: number }): ScreenRect => ({
  left: r.left,
  top: r.top,
  right: r.left + r.width,
  bottom: r.top + r.height,
});

/**
 * Regions the free area excludes at progress `t` (design §16): the HUD top band, the dock, the title corner
 * and the slots of the beat lines shown at `t`. Explore and press-start have no title or beats.
 */
export function blockedRects(stage: string, t: number, w: number, h: number): ScreenRect[] {
  const out: ScreenRect[] = [
    { left: 0, top: 0, right: w, bottom: HUD_TOP },
    { left: 0, top: h - DOCK_BAND, right: w, bottom: h },
  ];
  const beats = STAGE_BEATS[stage];
  if (!beats) return out;
  out.push(toRect(titleRect(w)));
  for (const beat of visibleBeats(beats.map((b) => ({ id: b.field, ...b })), t, maxVisibleBeats(w))) {
    out.push(toRect(slotRect(beat.slot, w, h)));
  }
  return out;
}

const hits = (a: ProjectedBox, b: ScreenRect) => a.minX < b.right && a.maxX > b.left && a.minY < b.bottom && a.maxY > b.top;

/** Throws unless the box is inside the viewport, centred in its middle third, a third of its height, and clear of text. */
export function assertFramed(box: ProjectedBox, stage: string, t: number, w: number, h: number, minShare = 1 / 3): void {
  const at = `${stage} t=${t.toFixed(2)} ${w}x${h} box x ${box.minX.toFixed(0)}..${box.maxX.toFixed(0)} y ${box.minY.toFixed(0)}..${box.maxY.toFixed(0)}`;
  const cx = (box.minX + box.maxX) / 2;
  if (box.minX < 0 || box.maxX > w || box.minY < 0 || box.maxY > h) throw new Error(`${at}: outside the viewport`);
  if (cx < w / 3 || cx > (2 * w) / 3) throw new Error(`${at}: centre x ${cx.toFixed(0)} outside the middle third`);
  if (box.maxY - box.minY < h * minShare) throw new Error(`${at}: shorter than ${(h * minShare).toFixed(0)}px`);
  assertClear(box, stage, t, w, h, at);
}

/** Throws unless the box is fully inside the viewport and clear of text (supporting cast of a stage). */
export function assertWhole(box: ProjectedBox, stage: string, t: number, w: number, h: number): void {
  const at = `${stage} t=${t.toFixed(2)} ${w}x${h} cast x ${box.minX.toFixed(0)}..${box.maxX.toFixed(0)} y ${box.minY.toFixed(0)}..${box.maxY.toFixed(0)}`;
  if (box.minX < 0 || box.maxX > w || box.minY < 0 || box.maxY > h) throw new Error(`${at}: outside the viewport`);
  assertClear(box, stage, t, w, h, at);
}

/** Throws when the box lies on the title, a used slot, the HUD or the dock. */
export function assertClear(box: ProjectedBox, stage: string, t: number, w: number, h: number, label = stage): void {
  for (const r of blockedRects(stage, t, w, h)) {
    if (hits(box, r)) throw new Error(`${label}: intersects text/HUD rect ${JSON.stringify(r)}`);
  }
}

export function projectPoints(shot: CameraShot, w: number, h: number, points: readonly Vector3[]): ProjectedBox {
  const camera = new PerspectiveCamera(effectiveFov(shot, w / h), w / h, 0.1, 200);
  camera.position.set(shot.position[0], shot.position[1], shot.position[2]);
  camera.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const box = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  const ndc = new Vector3();
  for (const p of points) {
    ndc.copy(p).project(camera);
    const px = (ndc.x * 0.5 + 0.5) * w;
    const py = (-ndc.y * 0.5 + 0.5) * h;
    box.minX = Math.min(box.minX, px);
    box.maxX = Math.max(box.maxX, px);
    box.minY = Math.min(box.minY, py);
    box.maxY = Math.max(box.maxY, py);
  }
  return box;
}

/** Projected box of the axis-aligned world box `centre ± half`. */
export function projectSubjectBox(shot: CameraShot, w: number, h: number, centre: Vector3, half: Vector3): ProjectedBox {
  const points: Vector3[] = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    points.push(new Vector3(centre.x + sx * half.x, centre.y + sy * half.y, centre.z + sz * half.z));
  }
  return projectPoints(shot, w, h, points);
}

/** The world box `min..max` as centre and half extents. */
export function worldBox(min: [number, number, number], max: [number, number, number]) {
  const centre = new Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
  const half = new Vector3((max[0] - min[0]) / 2, (max[1] - min[1]) / 2, (max[2] - min[2]) / 2);
  return { centre, half };
}

export const VIEWPORTS = [
  { w: 1440, h: 900 },
  { w: 500, h: 900 },
] as const;

/** Start, quarter steps and end progress. */
export const PROGRESS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;
