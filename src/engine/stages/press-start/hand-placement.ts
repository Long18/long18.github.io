const DEG = Math.PI / 180;

/** Visible world height at framing distance (Port hand.js). On a tall viewport the width is the limit, so the sleeve cannot fill the frame. */
export function handVisibleHeight(distance: number, fovDeg: number, aspect = 1): number {
  const vertical = 2 * distance * Math.tan((fovDeg * DEG) / 2);
  const width = vertical * Math.max(aspect, 1e-3);
  return Math.min(vertical, width);
}

/** Group scale so the hand spans half the visible height (Port hand.js). */
export function handScaleForViewport(visibleHeight: number, wristToTipLength: number): number {
  const length = Math.max(wristToTipLength, 1e-6);
  return (visibleHeight * 0.5) / length;
}