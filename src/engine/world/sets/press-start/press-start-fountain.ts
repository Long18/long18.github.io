import { Group } from 'three';

import type { WorldSetContext } from '../world-set';
import { buildCoinMesh } from './build-coin-mesh';

const N = 12;
const SPREAD = 1.1;
const H = 0.9;
/** Coins are half size: whole-size ones read as discs that cover the cast. */
const COIN_SCALE = 0.45;

const ROOT = { x: 0, y: 0.15, z: -6.2 };
/** World box every fountain coin stays inside (extra 0.1 for the wobble), for the framing tests. */
export const FOUNTAIN_BOX = {
  min: [ROOT.x - SPREAD * 0.74 - 0.35, ROOT.y + 0.1, ROOT.z - SPREAD * 0.28 - 0.15 - 0.2] as [number, number, number],
  max: [ROOT.x + SPREAD * 0.74 + 0.35, ROOT.y + 0.2 + H + 0.35, ROOT.z + SPREAD * 0.28 - 0.15 + 0.2] as [number, number, number],
};

type Slot = { mesh: Group; phase: number; x: number; z: number };

/** Rising/falling coin fountain behind the pedestal; positions are fixed, heights follow `time`. */
export function buildPressFountain(ctx: WorldSetContext): {
  root: Group;
  tick(time: number, speed?: number): void;
  /** World position of coin `i` (after the last tick). */
  coinAt(i: number, out: { x: number; y: number; z: number }): void;
  count: number;
  dispose(): void;
} {
  const root = new Group();
  root.name = 'fountain';
  root.position.set(ROOT.x, ROOT.y, ROOT.z);
  const slots: Slot[] = [];
  const dispose: (() => void)[] = [];
  for (let i = 0; i < N; i += 1) {
    const mesh = buildCoinMesh();
    mesh.scale.setScalar(COIN_SCALE);
    const phase = (i / N) * Math.PI * 2;
    const x = Math.cos(phase) * SPREAD * (0.5 + (i % 3) * 0.12);
    const z = Math.sin(phase) * SPREAD * 0.28 - 0.15;
    mesh.position.set(x, 0.2, z);
        root.add(mesh);
    slots.push({ mesh, phase, x, z });
    dispose.push(mesh.userData.dispose as () => void);
  }
  const tick = (time: number, speed = 0) => {
    const still = ctx.reducedMotion;
    const spin = speed * 4.2;
    for (const s of slots) {
      const wave = still ? 0.5 : (Math.sin(time * 1.4 + s.phase) + 1) * 0.5;
      s.mesh.position.y = 0.2 + wave * H;
      s.mesh.rotation.x = -0.4; // the body already stands upright; tilt the face up toward the high camera
      // A slow wobble, never a full turn: edge-on coins read as black slivers.
      s.mesh.rotation.y = Math.sin(s.phase + (still ? 0 : time * 0.9 + spin * 0.3)) * 0.5;
    }
  };
  return {
    root,
    tick,
    count: N,
    coinAt(i, out) {
      const m = slots[i % N]!.mesh.position;
      out.x = root.position.x + m.x;
      out.y = root.position.y + m.y;
      out.z = root.position.z + m.z;
    },
    dispose() {
      for (const fn of dispose) fn();
    },
  };
}