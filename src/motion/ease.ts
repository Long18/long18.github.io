import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

/** Same curves as `--ease-*` in src/styles/tokens.css; tests/motion/ease.test.ts keeps them equal. */
export const CURVES = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
  expo: [0.16, 1, 0.3, 1],
} as const;

export type EaseName = keyof typeof CURVES;

let registered = false;

/** Registers the named eases once; call before the first tween. */
export function registerEases(): void {
  if (registered) return;
  registered = true;
  gsap.registerPlugin(CustomEase);
  for (const [name, curve] of Object.entries(CURVES)) {
    CustomEase.create(`ink-${name}`, curve.join(','));
  }
}

export function ease(name: EaseName): string {
  registerEases();
  return `ink-${name}`;
}
