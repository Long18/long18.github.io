import { Vector2 } from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/** Prototype bloom: strength 0.35, radius 0.45, threshold 2 (emissive only). */
export function createBloomPass(): UnrealBloomPass {
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.35, 0.45, 2);
  bloom.enabled = true;
  return bloom;
}

export function resizeBloomPass(pass: UnrealBloomPass, width: number, height: number): void {
  pass.resolution.set(width, height);
}