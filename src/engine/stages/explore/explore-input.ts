import { clampPan, zoomAt, type Pan } from './explore-pan';

type Bounds = { w: number; h: number };

const DRAG_START = 4; // px before a press becomes a drag, so marker taps still click
const KEY_SPEED = 520; // px/s fling per WASD press
const KEY_STEP = 60; // px per WASD press under reduced motion
const FLING_WINDOW = 80; // ms: a release later than this after the last move does not fling
// Arrow up/down scroll the story (attach-input.ts); left/right are free.
const KEYS: Record<string, [number, number]> = {
  w: [0, 1],
  a: [1, 0],
  s: [0, -1],
  d: [-1, 0],
  arrowleft: [1, 0],
  arrowright: [-1, 0],
};

const editable = (t: EventTarget | null) =>
  t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]') !== null;

/**
 * Drag with inertia, wheel and pinch zoom on `frame`, WASD on the window while `frame` is shown.
 * Mutates `pan` in place; the stage's `update` steps the fling. Returns the detach function.
 */
export function attachExploreInput(
  frame: HTMLElement,
  pan: Pan,
  bounds: Bounds,
  reducedMotion: boolean,
  onTap?: (clientX: number, clientY: number) => void,
): () => void {
  const pts = new Map<number, { x: number; y: number }>();
  const fling = { vx: 0, vy: 0, at: 0 };
  let dragged = false;
  let eatClick = false;
  const set = (next: Pan) => Object.assign(pan, clampPan(next, bounds));
  const local = (x: number, y: number) => {
    const r = frame.getBoundingClientRect();
    return [x - r.left, y - r.top] as const;
  };

  const down = (e: PointerEvent) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pan.vx = pan.vy = fling.vx = fling.vy = 0;
    dragged = pts.size > 1;
    eatClick = false;
    fling.at = e.timeStamp;
  };
  const move = (e: PointerEvent) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    if (e.buttons === 0) {
      pts.delete(e.pointerId); // the release happened outside the frame
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    if (pts.size > 1) {
      const other = [...pts.entries()].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(prev.x - other.x, prev.y - other.y);
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      const [cx, cy] = local((e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      if (before > 0) set(zoomAt(pan, after / before, cx, cy));
    } else {
      if (!dragged && Math.hypot(dx, dy) < DRAG_START) return;
      if (!dragged) frame.setPointerCapture(e.pointerId);
      dragged = true;
      const dt = Math.max(1, e.timeStamp - fling.at) / 1000;
      fling.vx = reducedMotion ? 0 : dx / dt;
      fling.vy = reducedMotion ? 0 : dy / dt;
      set({ ...pan, x: pan.x + dx, y: pan.y + dy });
    }
    fling.at = e.timeStamp;
    prev.x = e.clientX;
    prev.y = e.clientY;
  };
  const up = (e: PointerEvent) => {
    const had = pts.has(e.pointerId);
    if (!pts.delete(e.pointerId)) return;
    if (!dragged && had && onTap) onTap(e.clientX, e.clientY);
    if (!dragged) return;
    eatClick = true;
    if (pts.size === 0 && e.timeStamp - fling.at < FLING_WINDOW) {
      pan.vx = fling.vx;
      pan.vy = fling.vy;
    }
  };
  const click = (e: MouseEvent) => {
    if (!eatClick) return;
    eatClick = false;
    e.stopPropagation();
  };
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation(); // the story scroll listens on window
    const [cx, cy] = local(e.clientX, e.clientY);
    set(zoomAt(pan, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), cx, cy));
  };
  const touch = (e: TouchEvent) => e.stopPropagation();
  const key = (e: KeyboardEvent) => {
    const dir = KEYS[e.key.toLowerCase()];
    if (!dir || e.metaKey || e.ctrlKey || e.altKey || editable(e.target) || frame.closest('[hidden]')) return;
    if (reducedMotion) set({ ...pan, x: pan.x + dir[0] * KEY_STEP, y: pan.y + dir[1] * KEY_STEP, vx: 0, vy: 0 });
    else Object.assign(pan, { vx: dir[0] * KEY_SPEED, vy: dir[1] * KEY_SPEED });
  };

  const wheelOpts = { passive: false };
  frame.addEventListener('pointerdown', down);
  frame.addEventListener('pointermove', move);
  frame.addEventListener('pointerup', up);
  frame.addEventListener('pointercancel', up);
  frame.addEventListener('click', click, true);
  frame.addEventListener('wheel', wheel, wheelOpts);
  frame.addEventListener('touchstart', touch);
  frame.addEventListener('touchmove', touch);
  window.addEventListener('keydown', key);
  return () => {
    frame.removeEventListener('pointerdown', down);
    frame.removeEventListener('pointermove', move);
    frame.removeEventListener('pointerup', up);
    frame.removeEventListener('pointercancel', up);
    frame.removeEventListener('click', click, true);
    frame.removeEventListener('wheel', wheel);
    frame.removeEventListener('touchstart', touch);
    frame.removeEventListener('touchmove', touch);
    window.removeEventListener('keydown', key);
  };
}
