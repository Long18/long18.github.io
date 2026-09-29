import type { EngineGateSnapshot } from '../../core/engine/snapshot';

const FREEZE_RAMP_S = 1.6;
const MELT_RAMP_S = 3.5;
const PAPER_RAMP_S = 1.4;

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
    tick(dt, gate, reducedMotion) {
      const accepted = gate?.strokeAccepted ?? false;
      if (accepted && sinceAccepted < 0) sinceAccepted = 0;
      if (sinceAccepted >= 0) sinceAccepted += dt;
      if (!reducedMotion) freeze = Math.min(freeze + dt / FREEZE_RAMP_S, 1);
      else freeze = 1;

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