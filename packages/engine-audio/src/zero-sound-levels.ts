/* Zero's sound levels (`spec-ui.md` audio table of the original page), as pure functions. */

/** Bed volumes per stage: stages 2 and 3 share a bed; stage 5 keeps stage 4's at 0.6 under its own. */
export const BEDS: Record<string, readonly (readonly [file: string, volume: number])[]> = {
  '1': [['amb_stage1', 0.55]],
  '2': [['amb_stage2-3', 0.55]],
  '3': [['amb_stage2-3', 0.55]],
  '4': [['amb_stage4-5', 1]],
  '5': [['amb_stage4-5', 0.6], ['amb_stage5', 0.7]],
};

/** The hold sound is stretched to the hold: rate = (file length / hold length) x 0.75. */
export const holdRate = (fileSeconds: number, holdSeconds: number): number =>
  fileSeconds > 0 && holdSeconds > 0 ? (fileSeconds / holdSeconds) * 0.75 : 1;

/** The drawing sound follows pointer speed (px/s): volume 0..0.255, rate 0.7..1.4. */
export function dragLevel(speed: number): { volume: number; rate: number } {
  const k = Math.min(Math.max(speed, 0) / 2000, 1);
  return { volume: k * 0.255, rate: 0.7 + k * 0.7 };
}

/* Burn windows of the ten bills (Zero's `Lx`: burnStart, burnEnd), over r = min(t / 0.35, 1). */
const BURNS = [[0.3, 1.5], [0.15, 0.9], [0.25, 1.25], [0.1, 1.3], [0.2, 1.5], [0.2, 1.5], [0.35, 1.2], [0.4, 1.3], [0.45, 1.4], [0.38, 1.25]] as const;

/** One money-burn loop per burning bill at 0.05 x 4 b (1 - b) while 0.001 < b < 0.95; here summed into one loop. */
export function moneyBurnVolume(t: number): number {
  const r = Math.min(Math.max(t, 0) / 0.35, 1);
  let sum = 0;
  for (const [a, b] of BURNS) {
    const burn = Math.min(1, Math.max(0, (r - a) / (b - a))); // hv, as in stack-money.ts
    if (burn > 0.001 && burn < 0.95) sum += 0.05 * 4 * burn * (1 - burn);
  }
  return sum;
}
