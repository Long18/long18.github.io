export function fillParticleInstanceData(
  count: number,
  box: [number, number, number],
  seed: number,
): { offsets: Float32Array; seeds: Float32Array } {
  let s = seed * 9301 + 49297;
  const random = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const offsets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      offsets[i * 3 + k] = (random() - 0.5) * box[k]!;
    }
    for (let k = 0; k < 4; k += 1) {
      seeds[i * 4 + k] = random();
    }
  }
  return { offsets, seeds };
}