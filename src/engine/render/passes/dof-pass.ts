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