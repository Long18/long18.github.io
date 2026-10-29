/** Map extent in world units (centred on the origin). */
export const EXPLORE_MAP_SIZE = 40;

/** Normalised map coordinates → ground x/z. */
export function uvToWorld(u: number, v: number, size = EXPLORE_MAP_SIZE): { x: number; z: number } {
  return { x: (u - 0.5) * size, z: (v - 0.5) * size };
}

/** Camera pitch above the ground in radians (wide screens, narrow screens); pin boards tilt by the same angle to face it. */
export const EXPLORE_TILT = (50 * Math.PI) / 180;
export const EXPLORE_TILT_NARROW = (66 * Math.PI) / 180;

/** Narrow portrait screens look down more steeply, which gives the island's depth more room for the pins. */
export const exploreTilt = (viewportW: number) => (viewportW < 768 ? EXPLORE_TILT_NARROW : EXPLORE_TILT);
