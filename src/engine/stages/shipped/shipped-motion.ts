function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

export function scrollEased(p: number): number {
  return p + (smoothstep(p) - p) * 0.45;
}

export function featuredIndex(p: number, beats: [number, number, number]): number {
  if (p < beats[0]) return -1;
  if (p < beats[1]) return 0;
  if (p < beats[2]) return 1;
  return 2;
}

export function seededRandom(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function layoutFrameView(
  fovDeg: number,
  aspect: number,
  zCam: number,
): { tan: number; h: number; w: number; near: number; aspect: number } {
  const tan = Math.tan((fovDeg * Math.PI) / 360);
  const h = 2 * zCam * tan;
  const w = h * aspect;
  const near = smoothstep((aspect - 0.7) / 0.6);
  return { tan, h, w, near, aspect };
}

export function rigInfluenceAt(p: number, settleFrom: number): number {
  if (p <= settleFrom) return 1;
  return 1 - (p - settleFrom) / (1 - settleFrom);
}