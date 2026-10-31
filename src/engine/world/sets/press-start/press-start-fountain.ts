import { Group } from 'three';

import type { WorldSetContext } from '../world-set';
import { buildCoinMesh } from './build-coin-mesh';

const N = 12;
const SPREAD = 1.45;
const H = 1.35;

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
  root.position.set(0, 0.15, -3.35);
  const slots: Slot[] = [];
  const dispose: (() => void)[] = [];
  for (let i = 0; i < N; i += 1) {
    const mesh = buildCoinMesh();
    const phase = (i / N) * Math.PI * 2;
    const x = Math.cos(phase) * SPREAD * (0.5 + (i % 3) * 0.12);
    const z = Math.sin(phase) * SPREAD * 0.28 - 0.15;
    mesh.position.set(x, 0.2, z);
    mesh.rotation.y = phase + Math.PI * 0.5;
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
      s.mesh.rotation.y = s.phase + (still ? 0 : time * 0.5 + spin);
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