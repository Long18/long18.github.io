/** Map offset (screen px), zoom and fling velocity (px/s). Screen point = offset + zoom * map point. */
export type Pan = { x: number; y: number; zoom: number; vx: number; vy: number };

const FRICTION = 0.9; // per 1/60 s
const REST = 0.5; // px/s below which the fling stops

/** One inertia step. Pass `out` (may be `p`) to write in place, so the frame loop allocates nothing. */
export function panStep(p: Pan, dt: number, out: Pan = { ...p }): Pan {
  const k = FRICTION ** (dt * 60);
  out.x = p.x + p.vx * dt;
  out.y = p.y + p.vy * dt;
  out.zoom = p.zoom;
  out.vx = Math.abs(p.vx * k) < REST ? 0 : p.vx * k;
  out.vy = Math.abs(p.vy * k) < REST ? 0 : p.vy * k;
  return out;
}

/** Zooms by `factor` around the screen point (cx, cy), which stays over the same map point. */
export function zoomAt(p: Pan, factor: number, cx: number, cy: number, min = 0.6, max = 3): Pan {
  const zoom = Math.min(max, Math.max(min, p.zoom * factor));
  const s = zoom / p.zoom;
  return { ...p, zoom, x: cx - (cx - p.x) * s, y: cy - (cy - p.y) * s };
}

const clampAxis = (v: number, frame: number, zoom: number) => {
  const slack = frame - frame * zoom;
  return Math.min(Math.max(v, Math.min(0, slack)), Math.max(0, slack));
};

/** Keeps the map (frame-sized at zoom 1) covering the frame when zoomed in, inside it when zoomed out. */
export function clampPan(p: Pan, bounds: { w: number; h: number }, out: Pan = { ...p }): Pan {
  const x = clampAxis(p.x, bounds.w, p.zoom);
  const y = clampAxis(p.y, bounds.h, p.zoom);
  out.vx = x === p.x ? p.vx : 0;
  out.vy = y === p.y ? p.vy : 0;
  out.x = x;
  out.y = y;
  out.zoom = p.zoom;
  return out;
}
