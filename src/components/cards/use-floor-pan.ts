import { useEffect, useRef, useState, type RefObject } from 'react';

import { prefersReducedMotion } from '../../motion';
import { CELL_H, CELL_W, SPIN, TILT, reelPosition, reelTarget, toFloor } from './floor-math';

export type FloorPan = { x: number; y: number; vx: number; vy: number; down: boolean; moved: number };

const KEY_STEP = 170; // px of screen travel for one arrow press
const REEL_CELLS = 16; // cards a reel runs past before it stops square on one
const REEL_MS = 2000;

/**
 * Drag, trackpad and arrow keys pan the floor, with inertia. The frame loop runs only while something moves; the grid
 * cell under the middle of the view is the only React state, so cards mount as they come into range.
 * In a page (`screen` false) only a sideways swipe pans, so a vertical scroll still scrolls the page past the floor.
 * Filling the screen (`screen` true, the Explorer) it owns the wheel and touch (the story scroll listens on `window`,
 * so they stop here) and, like the map, answers WASD and left/right on the window; up/down still scroll the story.
 */
export function useFloorPan(locked: RefObject<boolean>, enabled: boolean, screen: boolean, reelKey = 0) {
  const stage = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const pan = useRef<FloorPan>({ x: 0, y: 0, vx: 0, vy: 0, down: false, moved: 0 });
  const spinner = useRef<(() => void) | null>(null);
  const [centre, setCentre] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const el = stage.current;
    const floor = plane.current;
    if (!enabled || !el || !floor) return; // the stage only exists once the page is interactive
    const P = pan.current;
    const calm = prefersReducedMotion(); // no gliding after a flick
    let frame = 0;
    let last = 0;
    let lx = 0;
    let ly = 0;
    let cell = '0:0';
    // The reel: a fast run down the floor that slows and stops square on a card (the slot-machine entry).
    let reeling = false;
    let reelFrom = 0;
    let reelTo = 0;
    let reelAt = 0;

    const draw = () => {
      floor.style.transform = `rotateX(${TILT}deg) rotateZ(${SPIN}deg) translate3d(${-P.x}px,${-P.y}px,0)`;
      const cx = Math.round(P.x / CELL_W);
      const cy = Math.round(P.y / CELL_H);
      if (`${cx}:${cy}` !== cell) {
        cell = `${cx}:${cy}`;
        setCentre([cx, cy]);
      }
    };
    const spin = () => {
      if (calm || P.down) return;
      reeling = true;
      reelFrom = P.y;
      reelTo = reelTarget(P.y, REEL_CELLS);
      reelAt = performance.now();
      P.vx = P.vy = 0;
      kick();
    };
    spinner.current = spin;
    const step = (now: number) => {
      const f = Math.min((now - last) / 16.667, 3); // elapsed 60fps frames, capped: the same feel at 60 and 120 Hz
      last = now;
      if (reeling) {
        const t = (now - reelAt) / REEL_MS;
        P.y = reelPosition(reelFrom, reelTo, t);
        reeling = t < 1;
      } else if (!P.down) {
        const d = Math.pow(0.93, f);
        P.x += P.vx * f;
        P.y += P.vy * f;
        P.vx *= d;
        P.vy *= d;
      }
      draw();
      frame = P.down || reeling || Math.hypot(P.vx, P.vy) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => {
      draw();
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const push = (dx: number, dy: number, glide: number) => {
      const [fx, fy] = toFloor(dx, dy);
      P.x += fx;
      P.y += fy;
      P.vx = calm ? 0 : fx * glide;
      P.vy = calm ? 0 : fy * glide;
      kick();
    };

    const down = (event: PointerEvent) => {
      if (locked.current || event.button !== 0) return;
      reeling = false; // a grab stops the reel where it is
      P.down = true;
      P.moved = 0;
      P.vx = P.vy = 0;
      lx = event.clientX;
      ly = event.clientY;
    };
    const move = (event: PointerEvent) => {
      if (!P.down) return;
      const [fx, fy] = toFloor(event.clientX - lx, event.clientY - ly);
      lx = event.clientX;
      ly = event.clientY;
      P.moved += Math.abs(fx) + Math.abs(fy);
      P.x -= fx;
      P.y -= fy;
      P.vx = calm ? 0 : -fx;
      P.vy = calm ? 0 : -fy;
      kick();
    };
    const up = () => {
      P.down = false;
      kick();
    };
    // Only a mostly-sideways swipe pans; a vertical scroll still scrolls the page past the floor.
    const wheel = (event: WheelEvent) => {
      if (screen) event.stopPropagation();
      if (locked.current) return event.preventDefault();
      if (!screen && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      push(event.deltaX, screen ? event.deltaY : 0, 0.04); // a notch moves about two cards, a trackpad flick glides a little
    };
    const touch = (event: TouchEvent) => event.stopPropagation();
    const editable = (target: EventTarget | null) =>
      target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]') !== null;
    const keys = (event: KeyboardEvent) => {
      if (locked.current || event.metaKey || event.ctrlKey || event.altKey || editable(event.target) || el.closest('[hidden]')) return;
      const table: Record<string, number[]> = screen
        ? { a: [-KEY_STEP, 0], d: [KEY_STEP, 0], w: [0, -KEY_STEP], s: [0, KEY_STEP], arrowleft: [-KEY_STEP, 0], arrowright: [KEY_STEP, 0] }
        : { arrowleft: [-KEY_STEP, 0], arrowright: [KEY_STEP, 0], arrowup: [0, -KEY_STEP], arrowdown: [0, KEY_STEP] };
      const move = table[event.key.toLowerCase()];
      if (!move) return;
      event.preventDefault();
      push(move[0], move[1], 0.1);
    };

    el.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    const keyTarget: HTMLElement | Window = screen ? window : el;
    keyTarget.addEventListener('keydown', keys as EventListener);
    if (screen) {
      el.addEventListener('touchstart', touch);
      el.addEventListener('touchmove', touch);
    }
    draw();
    return () => {
      cancelAnimationFrame(frame);
      spinner.current = null;
      el.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      keyTarget.removeEventListener('keydown', keys as EventListener);
      el.removeEventListener('touchstart', touch);
      el.removeEventListener('touchmove', touch);
    };
  }, [locked, enabled, screen]);

  // Each new `reelKey` (an arrival) reels the floor; 0 is the floor that never reels.
  useEffect(() => {
    if (reelKey > 0 && enabled) spinner.current?.();
  }, [reelKey, enabled]);

  return { stage, plane, pan, centre };
}
