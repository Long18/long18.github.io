import { explorePinUvFromIndex } from '@long18/content/explore-map-pin-layout';

const SAME = 2e-6;

/** Minimal pin shape needed for override check. */
interface PinRow { u: number; v: number; }

/**
 * A pin row is an admin override only when its (u, v) is not the ring position `explorePinUvFromIndex` gave this
 * project's index in published order (that is what seeds and remote defaults hold). Returns the row to honour or null.
 */
export function adminPinOverride(row: PinRow | undefined, index: number): { u: number; v: number } | null {
  if (!row) return null;
  const ring = explorePinUvFromIndex(index);
  return Math.abs(row.u - ring.u) < SAME && Math.abs(row.v - ring.v) < SAME ? null : { u: row.u, v: row.v };
}
