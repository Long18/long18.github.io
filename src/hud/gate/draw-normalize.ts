/** Map pointer position to normalised gate coords roughly in (−1, 1), Port loader §3.2. */
export function normalizeGateSample(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
): { x: number; y: number } {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const scale = Math.min(rect.width, rect.height) / 2;
  if (scale <= 0) return { x: 0, y: 0 };
  return {
    x: (clientX - cx) / scale,
    y: (clientY - cy) / scale,
  };
}