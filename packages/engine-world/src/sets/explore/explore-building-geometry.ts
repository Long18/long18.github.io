import { BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { CREAM, CREAM_LIGHT, GLASS, GREEN, JELLY_BLUE, JELLY_RED, JELLY_YELLOW, PAPER, STONE, WOOD, WOOD_DARK } from '@long18/engine-world/sets/explore/explore-palette';

export type BuildingKind = 'house' | 'kiosk' | 'stall' | 'workshop';

/** Project category slug → building (game peaked house, web glass storefront, app small kiosk, tool workshop); anything else is a game. */
export function buildingKindFor(slug: string | undefined): BuildingKind {
  return slug === 'web' ? 'kiosk' : slug === 'app' ? 'stall' : slug === 'tool' ? 'workshop' : 'house';
}

/** Footprint in scale-1 units: width (x) by depth (z); the front faces +z. */
export const BUILDING_W = 2;
export const BUILDING_D = 1.6;

const paint = (g: BufferGeometry, hex: string): BufferGeometry => {
  const out = g.index ? g.toNonIndexed() : g;
  const c = new Color(hex);
  const rgb: number[] = [];
  for (let i = 0; i < out.getAttribute('position').count; i += 1) rgb.push(c.r, c.g, c.b);
  out.setAttribute('color', new Float32BufferAttribute(rgb, 3));
  out.deleteAttribute('uv');
  return out;
};

const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) =>
  paint(new BoxGeometry(w, h, d).translate(x, y, z), color);

/** A gable roof whose ridge runs along x: `w` deep (z), `h` tall, `d` long (x). */
function gable(w: number, h: number, d: number, y: number, color: string): BufferGeometry {
  const tri = new Shape().moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(0, h).closePath();
  return paint(new ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }).translate(0, y, -d / 2).rotateY(Math.PI / 2), color);
}

const windows = (y: number, z: number, xs: number[], color: string) => xs.map((x) => box(0.34, 0.34, 0.06, x, y, z, color));

const join = (parts: BufferGeometry[]) => mergeGeometries(parts) as BufferGeometry;

/** One merged, vertex-coloured body per kind; shared by every building of that kind. */
export function buildBuildingBody(kind: BuildingKind): BufferGeometry {
  const front = BUILDING_D / 2;
  if (kind === 'house')
    return join([
      box(1.8, 2.1, 1.5, 0, 1.05, 0, CREAM),
      gable(1.7, 0.55, 2.05, 2.1, JELLY_RED),
      box(0.42, 0.8, 0.06, 0.45, 0.4, front, WOOD),
      ...windows(1.0, front, [-0.45, 0.45], GLASS),
      ...windows(1.6, front, [-0.45, 0.45], GLASS),
    ]);
  if (kind === 'kiosk')
    return join([
      box(2, 1.9, 1.5, 0, 0.95, 0, GLASS),
      box(2.2, 0.14, 1.7, 0, 1.97, 0, JELLY_BLUE),
      box(1.2, 0.5, 0.8, 0.3, 2.3, -0.2, PAPER),
      box(2.1, 0.1, 0.6, 0, 1.2, front + 0.25, PAPER),
      box(2.1, 0.1, 0.3, 0, 1.12, front + 0.4, JELLY_BLUE),
      box(0.1, 1.9, 0.1, -0.95, 0.95, front, PAPER),
      box(0.1, 1.9, 0.1, 0.95, 0.95, front, PAPER),
    ]);
  if (kind === 'stall')
    return join([
      box(1.4, 1.7, 1.4, 0, 0.85, 0, CREAM_LIGHT),
      paint(new ConeGeometry(1.25, 1.0, 6).translate(0, 2.2, 0), JELLY_YELLOW),
      box(1.5, 0.1, 0.4, 0, 0.6, front + 0.1, WOOD),
      ...windows(1.1, front, [0], GLASS),
    ]);
  return join([
    box(2, 1.8, 1.5, 0, 0.9, 0, STONE),
    box(2.2, 0.12, 1.7, 0.1, 1.86, 0, GREEN),
    paint(new CylinderGeometry(0.24, 0.3, 1.3, 8).translate(-0.6, 2.4, -0.3), WOOD_DARK),
    box(0.7, 0.9, 0.06, -0.4, 0.45, front, WOOD),
    ...windows(1.1, front, [0.6], GLASS),
  ]);
}
