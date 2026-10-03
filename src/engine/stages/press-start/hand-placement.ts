const DEG = Math.PI / 180;

/** Visible world height at framing distance (Port hand.js). */
export function handVisibleHeight(distance: number, fovDeg: number): number {
  return 2 * distance * Math.tan((fovDeg * DEG) / 2);
}

/** Group scale so the hand spans half the visible height (Port hand.js). */
export function handScaleForViewport(visibleHeight: number, wristToTipLength: number): number {
  const length = Math.max(wristToTipLength, 1e-6);
  return (visibleHeight * 0.5) / length;
}