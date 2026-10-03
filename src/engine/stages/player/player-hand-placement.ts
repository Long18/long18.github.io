/** Wrist-to-index-tip length of the primitive Stage 1 hand stand-in (local units). */
export const PRIMITIVE_PLAYER_HAND_WRIST_TIP = 0.5;

/** Knuckle-to-tip share for primitive placement (Port `hand.reach`; matches rigged hand order). */
export const PRIMITIVE_PLAYER_HAND_REACH = 0.42;

/** Port `HAND_LEN * frame.unit`: visible hand length in world units. */
export function playerHandWorldLength(handLenShare: number, layoutUnit: number): number {
  return handLenShare * layoutUnit;
}

/** Port `length / hand.size` group scale for a rigged or primitive hand. */
export function playerHandGroupScale(worldLength: number, wristToTipNative: number): number {
  return worldLength / Math.max(wristToTipNative, 1e-6);
}

/** Port `tipDistance * frame.w + hand.reach * length` along the aim ray. */
export function playerHandAlongOffset(
  viewW: number,
  tipGap: number,
  tipEnd: number,
  closeness: number,
  wristReach: number,
  worldLength: number,
): number {
  const tipShare = tipGap + (tipEnd - tipGap) * closeness;
  return tipShare * viewW + wristReach * worldLength;
}