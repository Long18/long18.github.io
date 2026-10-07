import type { EngineGateSnapshot } from '../../core/engine/snapshot';

const MELT_RAMP_S = 3.5;
const PAPER_RAMP_S = 1.4;

/** Half-diagonal past a 16:9 corner, so freeze 1 covers the frame and 0 covers nothing. */
export const FROST_REACH = 1.25;
const FROST_EDGE = 0.12;

/** True once the ice, growing from the centre, has reached this radius. */
export function frostCoversPixel(freeze: number, radius: number): boolean {
  const reach = freeze * FROST_REACH;
  return radius <= reach - FROST_EDGE;
}

export function frostEaseInOut(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
}

export type FrostDrive = {
  reset: (reducedMotion: boolean) => void;
  tick: (
    dt: number,
    gate: EngineGateSnapshot | null | undefined,
    reducedMotion: boolean,
    loadProgress?: number,
  ) => {
    freeze: number;
    melt: number;
    white: number;
    strokeStrength: number;
    sinceAccepted: number;
    spreadStep: number;
  };
};

export function createFrostDrive(): FrostDrive {
  let freeze = 0;
  let sinceAccepted = -1;

  return {
    reset(reducedMotion) {
      freeze = reducedMotion ? 1 : 0;
      sinceAccepted = -1;
    },
    tick(dt, gate, reducedMotion, loadProgress = 1) {
      const accepted = gate?.strokeAccepted ?? false;
      if (accepted && sinceAccepted < 0) sinceAccepted = 0;
      if (sinceAccepted >= 0) sinceAccepted += dt;
      const opening = !gate?.shown;
      freeze = reducedMotion || !opening ? 1 : Math.min(Math.max(loadProgress, 0), 1);

      const melt =
        sinceAccepted >= 0 ? 1.2 * frostEaseInOut(Math.min(sinceAccepted / MELT_RAMP_S, 1)) : 0;
      const white =
        sinceAccepted >= 0 ? 1.8 * frostEaseInOut(Math.min(sinceAccepted / PAPER_RAMP_S, 1)) : 0;
      const strokeStrength = gate?.strokeDrawing ? 2 : 0;
      const spreadStep =
        sinceAccepted >= 0 ? 0.002 + Math.min(sinceAccepted / MELT_RAMP_S, 1) * 0.038 : 0;

      return { freeze, melt, white, strokeStrength, sinceAccepted, spreadStep };
    },
  };
}

export function frostCursorUv(ndcX: number, ndcY: number): [number, number] {
  return [(ndcX + 1) * 0.5, (ndcY + 1) * 0.5];
}