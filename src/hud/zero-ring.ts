const TURN_S = 2; // the handle sweeps a full turn in 2 s (sine in-out), then waits 2 s
const TRAIL_S = 2; // the trail is the angle swept in the last 2 s, capped at a full turn

const sineInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;

/** Cumulative handle angle (radians from 12 o'clock) at `s` seconds into the demo loop. */
export function demoAngle(s: number): number {
  if (s <= 0) return 0;
  const cycle = Math.floor(s / (TURN_S * 2));
  const local = s - cycle * TURN_S * 2;
  return Math.PI * 2 * (cycle + sineInOut(Math.min(1, local / TURN_S)));
}

/** Trail length in degrees at `s`: what the handle swept in the last TRAIL_S seconds. */
export function demoTrail(s: number): number {
  return Math.min(360, ((demoAngle(s) - demoAngle(s - TRAIL_S)) * 180) / Math.PI);
}

/**
 * Zero's circle hint (`EO` of the original page): a 2vh handle runs round a 40vh ring with a comet trail behind it, drawn as
 * a conic gradient on the ring and turned so its head sits on the handle. Paused (hidden by CSS) while the player draws.
 */
export function startRing(ring: HTMLElement, handle: HTMLElement | null): () => void {
  const start = performance.now();
  let frame = 0;
  const tick = () => {
    frame = requestAnimationFrame(tick);
    const s = (performance.now() - start) / 1000;
    const a = demoAngle(s);
    const len = demoTrail(s);
    ring.style.background = `conic-gradient(from 0deg, rgba(255,255,255,.85) 0deg, rgba(255,255,255,0) 4deg, rgba(255,255,255,0) ${Math.max(5, 360 - len)}deg, rgba(255,255,255,.85) 360deg)`;
    ring.style.transform = `rotate(${a}rad)`;
    if (handle) handle.style.transform = `rotate(${a}rad) translateY(-20vh)`;
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
