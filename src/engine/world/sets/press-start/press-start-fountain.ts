import { Group } from 'three';

import type { WorldSetContext } from '../world-set';
import { buildCoinMesh } from './build-coin-mesh';

const N = 16;
const SPREAD = 1.8;
const H = 2.8;

type Slot = { mesh: Group; phase: number; x: number; z: number };

/** Rising/falling coin fountain behind the pedestal; positions are fixed, heights follow `time`. */
export function buildPressFountain(ctx: WorldSetContext): {
  root: Group;
  tick(time: number, speed?: number): void;
  dispose(): void;
} {
  const root = new Group();
  root.name = 'fountain';
  root.position.set(0, 0, -2.4);
  const slots: Slot[] = [];
  const dispose: (() => void)[] = [];
  for (let i = 0; i < N; i += 1) {
    const mesh = buildCoinMesh();
    const phase = (i / N) * Math.PI * 2;
    const x = Math.cos(phase) * SPREAD * (0.55 + (i % 3) * 0.15);
    const z = Math.sin(phase) * SPREAD * 0.35;
    mesh.position.set(x, 0, z);
    mesh.rotation.y = phase;
    root.add(mesh);
    slots.push({ mesh, phase, x, z });
    dispose.push(mesh.userData.dispose as () => void);
  }
  const tick = (time: number, speed = 0) => {
    const still = ctx.reducedMotion;
    const spin = speed * 4.2;
    for (const s of slots) {
      const wave = still ? 0.5 : (Math.sin(time * 1.4 + s.phase) + 1) * 0.5;
      s.mesh.position.y = wave * H;
      s.mesh.rotation.x = still ? 0 : time * 0.6 + s.phase;
      s.mesh.rotation.y = s.phase + (still ? 0 : spin);
    }
  };
  return {
    root,
    tick,
    dispose() {
      for (const fn of dispose) fn();
    },
  };
}