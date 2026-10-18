import type { Material, Mesh, PerspectiveCamera, Scene, Texture, WebGLRenderer } from 'three';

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
