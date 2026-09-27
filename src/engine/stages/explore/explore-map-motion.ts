import { EXPLORE_MAP } from './explore-map-constants';

export function clampHalfHeight(zoom: number, mapAspect: number, viewportAspect: number): number {
  const viewCap = Math.min(
    EXPLORE_MAP.viewHalfHeight,
    (EXPLORE_MAP.viewHalfHeight * mapAspect) / Math.max(viewportAspect, 0.01),
  );
  const min = Math.min(EXPLORE_MAP.zoomMinHalfHeight, viewCap);
  return Math.min(viewCap, Math.max(min, zoom));
}

export function applyGlideInertia(
  velocity: { x: number; y: number },
  dt: number,
  dragging: boolean,
  reducedMotion: boolean,
): void {
  if (dragging || reducedMotion || dt <= 0) return;
  velocity.x *= Math.exp(-EXPLORE_MAP.glideDecayPerS * dt);
  velocity.y *= Math.exp(-EXPLORE_MAP.glideDecayPerS * dt);
  if (Math.hypot(velocity.x, velocity.y) < 1e-4) {
    velocity.x = 0;
    velocity.y = 0;
  }
}

export function stickDelta(stickX: number, stickY: number, dt: number): { x: number; y: number } {
  return {
    x: stickX * EXPLORE_MAP.stickSpeed * dt,
    y: stickY * EXPLORE_MAP.stickSpeed * dt,
  };
}

export function wheelZoomFactor(deltaY: number): number {
  return 1 + deltaY * EXPLORE_MAP.wheelZoomPerDelta;
}

export function wheelAllowed(entryElapsedS: number): boolean {
  return entryElapsedS >= EXPLORE_MAP.wheelIgnoreS;
}

export function easeToward(current: number, goal: number, dt: number, reducedMotion: boolean): number {
  if (reducedMotion || dt <= 0) return goal;
  const k = 1 - Math.exp(-EXPLORE_MAP.panEasePerS * dt);
  return current + (goal - current) * k;
}

export function entryFramingT(elapsedS: number, reducedMotion: boolean): number {
  if (reducedMotion) return 1;
  const t = elapsedS / EXPLORE_MAP.entryFramingS;
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

export function headlineShouldFade(
  elapsedS: number,
  moved: boolean,
  reducedMotion: boolean,
): boolean {
  if (reducedMotion) return true;
  if (moved) return true;
  return elapsedS >= EXPLORE_MAP.headlineFadeS;
}

export type CardFitInput = {
  markerScreenX: number;
  markerScreenY: number;
  viewportWidth: number;
  viewportHeight: number;
  cardWidth: number;
  cardHeight: number;
};

/** Wide-screen card beside marker (Port explore.js). */
export function fitMapCardPosition(input: CardFitInput): { left: number; top: number } {
  const { markerScreenX: mx, markerScreenY: my, viewportWidth: vw, cardWidth: w, cardHeight: h } = input;
  const margin = EXPLORE_MAP.cardMarginPx;
  const gap = EXPLORE_MAP.cardGapPx;
  let left = mx + w / 2 + gap;
  if (left + w / 2 > vw - margin) left = mx - w / 2 - gap;
  left = Math.min(Math.max(left, w / 2 + margin), vw - w / 2 - margin);
  const top = Math.min(Math.max(my, h / 2 + margin), input.viewportHeight - h / 2 - margin);
  return { left, top };
}

export function clampPan(
  pan: { x: number; y: number },
  halfHeight: number,
  mapWidth: number,
  mapHeight: number,
  viewportAspect: number,
): void {
  const maxX = Math.max(0, mapWidth / 2 - halfHeight * viewportAspect);
  const maxY = Math.max(0, mapHeight / 2 - halfHeight);
  pan.x = Math.min(maxX, Math.max(-maxX, pan.x));
  pan.y = Math.min(maxY, Math.max(-maxY, pan.y));
}