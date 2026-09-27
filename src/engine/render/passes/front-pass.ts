import { Scene, type Camera } from 'three';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';

export function createFrontScene(): Scene {
  return new Scene();
}

export function createFrontRenderPass(
  front: Scene,
  camera: Camera,
): RenderPass {
  const pass = new RenderPass(front, camera);
  pass.clear = false;
  pass.clearDepth = true;
  pass.enabled = false;
  return pass;
}