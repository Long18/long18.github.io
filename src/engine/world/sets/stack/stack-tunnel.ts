import { Box3, DoubleSide, Group, MeshStandardMaterial, PointLight, type Mesh, type Object3D } from 'three';

import { disposeTree } from '../../props/dispose-tree';
import { createZeroLoader, zeroUrl } from '../../zero/zero-assets';

/* Zero's stage-3 tunnel (config `Z` of the original page): eight chained copies of `tunnel_new_new.glb` at scale 0.05. */
const COPIES = 8;
const PULSE_SPEED = 6;
const PULSE_SPACING = 10;

/**
 * The green tunnel the camera falls into at the end of the money beat, with Zero's travelling emissive band (`cS` patch:
 * q = fract(z * freq + time), band = 1 - smoothstep(0, width, min(q, 1 - q)), emissive *= 1 + gain * band). `scale` is how
 * much larger than Zero's scene the parent works, so the band spacing stays the same on screen.
 */
export function buildTunnel(scale: number) {
  const root = new Group();
  root.name = 'zero-tunnel';
  root.visible = false;
  const uniforms = {
    uPulseTime: { value: 0 },
    uPulseFreq: { value: 1 / (PULSE_SPACING * scale) },
    uPulseWidth: { value: 0.05 },
    uPulseGain: { value: 3 },
  };
  const material = new MeshStandardMaterial({ color: 0x42ffb7, emissive: 0x004216, emissiveIntensity: 0.5, metalness: 0.29, roughness: 0.34, side: DoubleSide, transparent: true, opacity: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vTunnelZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTunnelZ = (modelMatrix * vec4(transformed, 1.0)).z;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTunnelZ;\nuniform float uPulseTime;\nuniform float uPulseFreq;\nuniform float uPulseWidth;\nuniform float uPulseGain;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n{\n  float q = fract(vTunnelZ * uPulseFreq + uPulseTime);\n  float bd = min(q, 1.0 - q);\n  float band = 1.0 - smoothstep(0.0, uPulseWidth, bd);\n  totalEmissiveRadiance *= 1.0 + uPulseGain * band;\n}',
      );
  };
  material.customProgramCacheKey = () => 'zero-tunnel-pulse';
  const light = new PointLight(0x9bc3ac, 0, 120, 1.5);
  root.add(light);
  const zero = createZeroLoader();
  let alive = true;
  zero.loader.load(zeroUrl('models/tunnel_new_new.glb'), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    const model = gltf.scene;
    model.scale.setScalar(0.05);
    // the exit plane in the file is dropped; Zero swaps it for its own glowing plane
    const drop: Object3D[] = [];
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      if (mesh.name.toLowerCase().includes('plane')) drop.push(mesh);
      else {
        mesh.material = material;
        mesh.frustumCulled = false;
      }
    });
    for (const o of drop) o.removeFromParent();
    root.add(model);
    model.updateWorldMatrix(true, true);
    const box = new Box3().setFromObject(model);
    const depth = box.max.z - box.min.z;
    for (let i = 1; i < COPIES && depth > 0; i += 1) {
      const copy = model.clone();
      copy.position.z += depth * i;
      root.add(copy);
    }
  });
  let last = 0;
  return {
    root,
    /** `on` is Zero's step at t >= 0.85; `time` in seconds. */
    update(on: boolean, time: number) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      uniforms.uPulseTime.value += (PULSE_SPEED / PULSE_SPACING) * dt;
      root.visible = on;
      material.opacity = on ? 1 : 0;
      light.intensity = on ? 0.1 : 0;
    },
    dispose() {
      alive = false;
      zero.dispose();
      material.dispose();
      disposeTree(root);
    },
  };
}
