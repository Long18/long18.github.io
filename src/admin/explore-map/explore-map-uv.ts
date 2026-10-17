export function clampMapUv(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function clientToMapUv(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): { u: number; v: number } {
  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) {
    return { u: 0.5, v: 0.5 };
  }
  const local = point.matrixTransform(matrix.inverse());
  return { u: clampMapUv(local.x), v: clampMapUv(local.y) };
}