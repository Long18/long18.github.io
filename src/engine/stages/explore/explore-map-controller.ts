import { EXPLORE_MAP } from './explore-map-constants';
import {
  applyGlideInertia,
  clampHalfHeight,
  clampPan,
  easeToward,
  entryFramingT,
  stickDelta,
  wheelAllowed,
  wheelZoomFactor,
} from './explore-map-motion';
import { onExploreCommand, type ExploreMapCommand } from './explore-map-events';
import type { ExploreMapController, ExploreMapPan } from './explore-map-types';

export type { ExploreMapController, ExploreMapPan } from './explore-map-types';

type MapState = {
  pan: ExploreMapPan;
  panGoal: ExploreMapPan;
  velocity: ExploreMapPan;
  zoomHalf: number;
  zoomGoal: number;
  entryElapsed: number;
  selectedIndex: number | null;
  stick: { x: number; y: number };
  drag: null | { x: number; y: number; lastX: number; lastY: number; moved: boolean };
};

export function createExploreMapController(mapAspect: number): ExploreMapController {
  const state: MapState = {
    pan: { x: 0, y: 0 },
    panGoal: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    zoomHalf: EXPLORE_MAP.viewHalfHeight as number,
    zoomGoal: EXPLORE_MAP.viewHalfHeight as number,
    entryElapsed: 0,
    selectedIndex: null as number | null,
    stick: { x: 0, y: 0 },
    drag: null as null | { x: number; y: number; lastX: number; lastY: number; moved: boolean },
  };

  const perPixel = (halfH: number, framing: number, vh: number) => (2 * halfH * framing) / Math.max(vh, 1);

  const stepInner = (
    dt: number,
    reducedMotion: boolean,
    viewport: { w: number; h: number; aspect: number },
    mapW: number,
    mapH: number,
  ): number => {
    state.entryElapsed += dt;
    const framingExtra = entryFramingT(state.entryElapsed, reducedMotion);
    const from4 = 1.04 * 2.2;
    const shown = Math.min(1, mapH / 2 / (from4 * Math.max(viewport.aspect / mapAspect, 1)) / state.zoomHalf);
    const framingMul = reducedMotion ? 1 : shown + (1 - shown) * framingExtra;

    const stickMove = stickDelta(state.stick.x, state.stick.y, dt);
    if (stickMove.x || stickMove.y) {
      state.panGoal.x += stickMove.x;
      state.panGoal.y += stickMove.y;
      state.velocity.x = state.velocity.y = 0;
    } else if (!state.drag && !reducedMotion) {
      state.panGoal.x += state.velocity.x;
      state.panGoal.y += state.velocity.y;
      applyGlideInertia(state.velocity, dt, Boolean(state.drag), reducedMotion);
    }

    state.zoomGoal = clampHalfHeight(state.zoomGoal, mapAspect, viewport.aspect);
    state.zoomHalf = easeToward(state.zoomHalf, state.zoomGoal, dt, reducedMotion);
    clampPan(state.panGoal, state.zoomGoal, mapW, mapH, viewport.aspect);
    state.pan.x = easeToward(state.pan.x, state.panGoal.x, dt, reducedMotion);
    state.pan.y = easeToward(state.pan.y, state.panGoal.y, dt, reducedMotion);
    clampPan(state.pan, state.zoomHalf, mapW, mapH, viewport.aspect);
    return framingMul;
  };

  return {
    get pan() {
      return state.pan;
    },
    get panGoal() {
      return state.panGoal;
    },
    get velocity() {
      return state.velocity;
    },
    get zoomHalf() {
      return state.zoomHalf;
    },
    get zoomGoal() {
      return state.zoomGoal;
    },
    get entryElapsed() {
      return state.entryElapsed;
    },
    get selectedIndex() {
      return state.selectedIndex;
    },
    get stick() {
      return state.stick;
    },

    step: stepInner,

    screenOf(mapX, mapY, viewport, framingMul) {
      const z = state.pan;
      const half = state.zoomHalf * framingMul;
      return {
        x: viewport.w / 2 + ((mapX - z.x) * viewport.h) / (2 * half),
        y: viewport.h / 2 - ((mapY - z.y) * viewport.h) / (2 * half),
      };
    },

    pickAt(px, py, sites, viewport, framingMul) {
      const screenOf = (mapX: number, mapY: number) => this.screenOf(mapX, mapY, viewport, framingMul);
      let best: { index: number; d: number } | null = null;
      const half = EXPLORE_MAP.hitPx / 2;
      for (let i = 0; i < sites.length; i += 1) {
        const site = sites[i]!;
        const s = screenOf(site.x, site.y);
        const dx = Math.abs(s.x - px);
        const dy = Math.abs(s.y - py);
        if (dx > half || dy > half) continue;
        const dist = dx + dy;
        if (!best || dist < best.d) best = { index: i, d: dist };
      }
      return best === null ? null : best.index;
    },

    pointerDown(x, y) {
      state.drag = { x, y, lastX: x, lastY: y, moved: false };
      state.velocity.x = state.velocity.y = 0;
    },

    pointerMove(x, y) {
      if (!state.drag) return;
      const dx = x - state.drag.lastX;
      const dy = y - state.drag.lastY;
      if (Math.hypot(x - state.drag.x, y - state.drag.y) > EXPLORE_MAP.clickDragPx) state.drag.moved = true;
      const c = perPixel(state.zoomHalf, 1, window.innerHeight);
      state.velocity.x = -dx * c;
      state.velocity.y = dy * c;
      state.panGoal.x += state.velocity.x;
      state.panGoal.y += state.velocity.y;
      state.drag.lastX = x;
      state.drag.lastY = y;
    },

    pointerUp(): { lastX: number; lastY: number; moved: boolean } | null {
      const was = state.drag;
      state.drag = null;
      if (!was) return null;
      return { lastX: was.lastX, lastY: was.lastY, moved: was.moved };
    },

    wheel(deltaY, clientX, clientY, viewport) {
      if (!wheelAllowed(state.entryElapsed)) return;
      const before = state.zoomGoal;
      state.zoomGoal = clampHalfHeight(
        state.zoomGoal * wheelZoomFactor(deltaY),
        mapAspect,
        viewport.aspect,
      );
      const ndcX = (clientX / viewport.w) * 2 - 1;
      const ndcY = 1 - (clientY / viewport.h) * 2;
      state.panGoal.x += ndcX * (viewport.w / viewport.h) * (before - state.zoomGoal);
      state.panGoal.y += ndcY * (before - state.zoomGoal);
    },

    bindCommands() {
      return onExploreCommand((detail: ExploreMapCommand) => {
        if (detail.command === 'zoom-in') {
          state.zoomGoal = clampHalfHeight(state.zoomGoal * EXPLORE_MAP.zoomStep, mapAspect, window.innerWidth / window.innerHeight);
        } else if (detail.command === 'zoom-out') {
          state.zoomGoal = clampHalfHeight(state.zoomGoal / EXPLORE_MAP.zoomStep, mapAspect, window.innerWidth / window.innerHeight);
        }
      });
    },

    reset() {
      state.pan.x = state.pan.y = state.panGoal.x = state.panGoal.y = 0;
      state.velocity.x = state.velocity.y = 0;
      state.zoomHalf = EXPLORE_MAP.viewHalfHeight as number;
      state.zoomGoal = EXPLORE_MAP.viewHalfHeight as number;
      state.entryElapsed = 0;
      state.selectedIndex = null;
      state.drag = null;
    },
  };
}