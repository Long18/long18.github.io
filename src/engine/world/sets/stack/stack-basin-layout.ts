import { POOL_COLS } from '../../../stages/stack/stack-slot';

export const BASIN = {
  y: 0.35,
  radius: 2.1,
  depth: 0.55,
  dropY: 2.2,
} as const;

const tilt = (seed: number) => {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return (n - Math.floor(n)) * 0.14 - 0.07;
};

/** Seeded pile slot inside the basin for coin `i`. */
export function basinCoinPose(i: number) {
  const col = i % POOL_COLS;
  const row = Math.floor(i / POOL_COLS);
  const ring = 0.35 + row * 0.22;
  const angle = (col / POOL_COLS) * Math.PI * 2 + row * 0.4;
  return {
    x: Math.cos(angle) * ring,
    z: Math.sin(angle) * ring,
    y: BASIN.y + row * 0.08,
    rx: tilt(i * 1.7),
    rz: tilt(i * 2.3 + 1),
  };
}

export const stackSideX = (side: number) => (side > 0 ? 4.5 : -4.5);