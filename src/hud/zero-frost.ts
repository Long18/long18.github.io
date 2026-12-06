import type { Intent } from '@long18/engine-core/snapshot';
import { zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { SCENE_COLOURS } from '../styles/scene-palette';
import { sceneAlpha } from '../styles/scene-rgb';

const FOG = SCENE_COLOURS.pressStartFog;
const RADIUS = 46;

/** Paints the frost texture; a held pointer wipes a trail the ice slowly closes over; samples the held stroke for the circle gate. */
export function startFrost(canvas: HTMLCanvasElement, send: (intent: Intent) => void): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const h = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const image = new Image();
  image.src = zeroUrl('textures/frost.webp');
  const paint = () => {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = FOG;
    ctx.fillRect(0, 0, w, h);
    const scale = Math.max(w / image.width, h / image.height);
    ctx.globalAlpha = 0.7;
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(image, (w - image.width * scale) / 2, (h - image.height * scale) / 2, image.width * scale, image.height * scale);
    ctx.globalAlpha = 1;
  };
  // a finished frost frame, kept offscreen so the ice can grow back over the wiped trail
  const full = document.createElement('canvas');
  full.width = w;
  full.height = h;
  const fullCtx = full.getContext('2d');
  image.onload = () => {
    paint();
    fullCtx?.drawImage(canvas, 0, 0);
  };
  paint();
  fullCtx?.drawImage(canvas, 0, 0);
  let lastTick = performance.now();

  const dot = canvas.parentElement?.querySelector<HTMLElement>('.zgate__dot') ?? null;
  const head = { x: -99, y: -99 };
  let down = false;
  let last: { x: number; y: number } | null = null;
  let frame = 0;
  let pending: { x: number; y: number } | null = null;
  const wipe = (x: number, y: number) => {
    ctx.globalCompositeOperation = 'destination-out';
    const from = last ?? { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (RADIUS * 0.3)));
    for (let i = 1; i <= steps; i += 1) {
      const px = (from.x + ((x - from.x) * i) / steps) * dpr;
      const py = (from.y + ((y - from.y) * i) / steps) * dpr;
      const g = ctx.createRadialGradient(px, py, 0, px, py, RADIUS * dpr);
      g.addColorStop(0, sceneAlpha('pressStartDeep', 0.5));
      g.addColorStop(1, sceneAlpha('pressStartDeep', 0));
      ctx.fillStyle = g;
      ctx.fillRect(px - RADIUS * dpr, py - RADIUS * dpr, RADIUS * 2 * dpr, RADIUS * 2 * dpr);
    }
    last = { x, y };
  };
  // One stroke sample per frame in normalised device coordinates, like the original gate.
  const tick = () => {
    frame = requestAnimationFrame(tick);
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastTick) / 1000);
    lastTick = now;
    // Zero's trail fades at exp(-0.2 dt): the ice closes again slowly
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1 - Math.exp(-dt * 0.2);
    ctx.drawImage(full, 0, 0);
    ctx.globalAlpha = 1;
    if (dot && pending) {
      // The dot follows the pointer with a little lag; its CSS glow and tail do the rest.
      head.x += (pending.x - head.x) * 0.35;
      head.y += (pending.y - head.y) * 0.35;
      dot.style.transform = `translate(${head.x}px, ${head.y}px)`;
      dot.style.opacity = '1';
    }
    if (!down || !pending) return;
    send({ type: 'strokeSample', x: (pending.x / canvas.clientWidth) * 2 - 1, y: -((pending.y / canvas.clientHeight) * 2 - 1), t: performance.now() });
  };
  frame = requestAnimationFrame(tick);
  const at = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });
  const onMove = (e: PointerEvent) => {
    pending = at(e);
    // only a held pointer wipes the ice, as on the original page
    if (down) wipe(pending.x, pending.y);
  };
  const onDown = (e: PointerEvent) => {
    down = true;
    canvas.parentElement?.setAttribute('data-drawing', '');
    pending = at(e);
    last = null;
  };
  const onUp = () => {
    canvas.parentElement?.removeAttribute('data-drawing');
    if (down) send({ type: 'strokeEnd' });
    down = false;
    last = null;
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  };
}