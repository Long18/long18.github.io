/** Map extent in world units (centred on the origin). */
export const EXPLORE_MAP_SIZE = 40;

/** Normalised map coordinates → ground x/z. */
export function uvToWorld(u: number, v: number, size = EXPLORE_MAP_SIZE): { x: number; z: number } {
  return { x: (u - 0.5) * size, z: (v - 0.5) * size };
}