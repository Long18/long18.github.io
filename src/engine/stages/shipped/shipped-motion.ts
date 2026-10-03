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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export type PaneLayoutPane = {
  z: number;
  height: number;
  aspect: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  back: boolean;
};

export type PaneLayoutParams = {
  pane: PaneLayoutPane;
  scrollEased: number;
  focus: number;
  held: number;
  hot: number;
  frame: ReturnType<typeof layoutFrameView>;
  zCamera: number;
  rigShiftX?: number;
  rigLiftY?: number;
  rigPull?: number;
  time?: number;
  phaseY?: number;
  reducedMotion?: boolean;
};

export type PaneLayoutResult = {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
};

/** Port `game.js` pane position and scale each frame (subjects/game.js). */
export function layoutPaneMesh(params: PaneLayoutParams): PaneLayoutResult {
  const { pane, scrollEased: e, focus: f, held, hot, frame, zCamera } = params;
  const z = pane.z + f * (3.4 - pane.z) + held * 0.7 * (pane.back ? 0.3 : 1);
  const dist = zCamera - z;
  const vh = 2 * dist * frame.tan;
  const vw = vh * frame.aspect;
  const nx = lerp(pane.x0, pane.x1, e);
  const ny = lerp(pane.y0, pane.y1, e);
  const pull = params.rigPull ?? 0;
  const depthNear = Math.min(Math.max((pane.z + 3.2) / 6.4, 0), 1);
  const shift = -(params.rigShiftX ?? 0) * pull * (0.03 + 0.07 * depthNear);
  const lift = (params.rigLiftY ?? 0) * pull * (0.02 + 0.05 * depthNear);
  const near = frame.near;
  const x = lerp(nx * 0.5 * vw + shift * frame.w, -0.18 * vw * near, f);
  let y = lerp(ny * 0.5 * vh + lift * frame.h, lerp(0.17, -0.06, near) * vh, f);
  if (!params.reducedMotion && params.time != null && params.phaseY != null) {
    y += Math.sin(params.time * 0.6 + params.phaseY) * 0.012 * vh;
  }
  const base = pane.height * 0.68 * (0.65 + 0.35 * near);
  const height =
    vh * lerp(base, 0.4 * (0.5 + 0.5 * near), f) * (1 + 0.05 * held + 0.05 * hot);
  return {
    x,
    y,
    z,
    scaleX: height * pane.aspect,
    scaleY: height,
  };
}