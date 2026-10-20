import type { Material, Mesh, Object3D, PerspectiveCamera, Scene, Texture, WebGLRenderer } from 'three';

const TEX_SLOT = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'bumpMap', 'roughnessMap', 'metalnessMap'] as const;

/** Compile shaders and upload textures for everything in the scene so the first frame does not stall. */
export const warmGpu = (gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera) => {
  gl.compile(scene, camera);
  scene.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (!mat) continue;
      for (const key of TEX_SLOT) {
        const tex = (mat as Material & Record<string, unknown>)[key] as Texture | undefined;
        if (tex?.isTexture) gl.initTexture(tex);
      }
    }
  });
};

const SCAN_EVERY = 15;

/**
 * Uploads textures that arrive after the stage was warmed (covers decode late) one per frame, so the frame
 * that first shows them does not upload them all at once.
 */
export function createLateTextureWarmer(gl: Pick<WebGLRenderer, 'initTexture'>, scene: Scene) {
  const seen = new WeakSet<Texture>();
  const queue: Texture[] = [];
  let frames = 0;
  const collect = (obj: Object3D) => {
    const mats = (obj as Mesh).material;
    if (!mats) return;
    for (const mat of Array.isArray(mats) ? mats : [mats]) {
      for (const key of TEX_SLOT) {
        const tex = (mat as Material & Record<string, unknown>)[key] as Texture | undefined;
        if (tex?.isTexture && !seen.has(tex)) {
          seen.add(tex);
          queue.push(tex);
        }
      }
    }
  };
  return {
    step() {
      if (queue.length === 0 && (frames += 1) % SCAN_EVERY === 0) scene.traverse(collect);
      const tex = queue.shift();
      if (tex) gl.initTexture(tex);
    },
  };
}
