import { explorePinUvFromIndex } from '../../../../content/explore-map-pin-layout';
import type { ExploreMapPinRow } from '../../../../content/schema/explore-map';

const SAME = 2e-6;

/**
 * A pin row is an admin override only when its (u, v) is not the ring position `explorePinUvFromIndex` gave this
 * project's index in published order (that is what seeds and remote defaults hold). Returns the row to honour or null.
 */
export function adminPinOverride(row: ExploreMapPinRow | undefined, index: number): { u: number; v: number } | null {
  if (!row) return null;
  const ring = explorePinUvFromIndex(index);
  return Math.abs(row.u - ring.u) < SAME && Math.abs(row.v - ring.v) < SAME ? null : { u: row.u, v: row.v };
}
