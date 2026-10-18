/** Bowl in world units: `floor` is the top of the inside floor the coins rest on; `rim` the lip height. */
export const BASIN = {
  radius: 2.1,
  floor: 0.16,
  floorRadius: 1.25,
  rim: 0.62,
  dropY: 2.2,
} as const;

/** Coins per pile layer, bottom up (centre + six, five, three, one); layers then repeat for long skill lists. */
const LAYERS = [7, 5, 3, 1] as const;
const LAYER_LIFT = 0.12;
const COIN_HALF = 0.07;

const tilt = (seed: number) => {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return (n - Math.floor(n)) * 0.14 - 0.07;
};

/** Seeded pile slot inside the basin for coin `i`: flat layers that narrow upward, so the pile reads as a heap. */
export function basinCoinPose(i: number) {
  let layer = 0;
  let k = i;
  while (k >= LAYERS[layer % LAYERS.length]!) {
    k -= LAYERS[layer % LAYERS.length]!;
    layer += 1;
  }
  const size = LAYERS[layer % LAYERS.length]!;
  const ring = layer % LAYERS.length === 0 ? 0.98 : layer % LAYERS.length === 1 ? 0.55 : 0.4;
  const centre = layer % LAYERS.length === 0 && k === 0;
  const ringCount = layer % LAYERS.length === 0 ? size - 1 : size;
  const angle = ((centre ? 0 : k - (layer % LAYERS.length === 0 ? 1 : 0)) / ringCount) * Math.PI * 2 + layer * 0.5;
  const r = centre || size === 1 ? 0 : ring;
  return {
    x: Math.cos(angle) * r,
    z: Math.sin(angle) * r,
    y: BASIN.floor + COIN_HALF + layer * LAYER_LIFT,
    rx: tilt(i * 1.7) * 0.85,
    rz: tilt(i * 2.3 + 1) * 0.85,
  };
}

export const stackSideX = (side: number) => (side > 0 ? 4.5 : -4.5);