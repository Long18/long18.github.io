export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Transform that makes an element laid out at `to` look like it sits at `from`. Animate it to the identity to fly it. */
export function flipTransform(from: Rect, to: Rect): { x: number; y: number; scaleX: number; scaleY: number } {
  return {
    x: from.left - to.left,
    y: from.top - to.top,
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
  };
}
