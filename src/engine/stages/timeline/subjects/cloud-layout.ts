export type CloudSpec = {
  baseZ: number;
  nx: number;
  ny: number;
  size: number;
  roll: number;
  cell: number;
  bob: [number, number, number];
  offset: number;
};

function seededRandom(seed: number): () => number {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function buildCloudSpecs(
  layerZs: number[],
  layerCounts: number[],
  seed: number,
): CloudSpec[] {
  const random = seededRandom(seed);
  const spec: CloudSpec[] = [];

  layerZs.forEach((z, layer) => {
    const u = layer / Math.max(layerZs.length - 1, 1);
    for (let i = 0; i < layerCounts[layer]; i += 1) {
      let nx = 0;
      let ny = 0;
      for (let tries = 0; tries < 12; tries += 1) {
        nx = random() * 2 - 1;
        ny = random() * 2 - 1;
        const density =
          0.5 + 0.5 * Math.sin(nx * 3.1 + layer * 0.7) * Math.cos(ny * 2.6 - layer * 0.5);
        if (random() < density ** 1.5) break;
      }
      spec.push({
        baseZ: z + (random() * 2 - 1),
        nx,
        ny,
        size: 0.55 * (1.2 + (11 - 1.2) * u + random() * (0.8 + (5 - 0.8) * u)),
        roll: (random() * 2 - 1) * 0.25,
        cell: Math.floor(random() * 6),
        bob: [0.2 + random() * 0.4, 0.25 + random() * 0.45, random() * 6.28],
        offset: random() * 40,
      });
    }
  });

  spec.sort((a, b) => a.baseZ - b.baseZ);
  return spec;
}