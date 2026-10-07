import type { Camera, Scene } from 'three';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';

/** Prototype DoF: focus 6, aperture 0.0015, maxblur 0.004. */
export function createDofPass(scene: Scene, camera: Camera): BokehPass {
  return new BokehPass(scene, camera, {
    focus: 6,
    aperture: 0.0015,
    maxblur: 0.004,
  });
}

/** Port sets this to the distance `view()` returns. Explore's map sits on that plane. */
export function setDofFocus(pass: BokehPass, distance: number): void {
  const focus = (pass.uniforms as { focus?: { value: number } }).focus;
  if (focus) focus.value = distance;
}