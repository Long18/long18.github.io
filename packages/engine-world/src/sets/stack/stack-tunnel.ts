import { Box3, DoubleSide, Group, MeshStandardMaterial, PointLight, Vector3, type Mesh } from 'three';

import { disposeTree } from '@long18/engine-world/props/dispose-tree';
import { createZeroLoader, zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { patchTunnel, tunnelUniforms } from '@long18/engine-world/sets/stack/stack-tunnel-shader';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/* Zero's stage-3 tunnel (config `Z` of the original page): eight chained copies of `tunnel_new_new.glb` at scale 0.05. */
const COPIES = 8;
const PULSE_SPEED = 6;
const PULSE_SPACING = 10;
const BASE_Z = 27; // Zero's `aS`: the tunnel group sits at 27 + o
const PLANE_AHEAD = 4;
const GLOW_AHEAD = 7;

const wall = (uniforms: ReturnType<typeof tunnelUniforms>, fade: boolean) => {
  const m = new MeshStandardMaterial({ color: SCENE_COLOURS.stackGlow, emissive: SCENE_COLOURS.stackTunnelEmissive, emissiveIntensity: 0.5, metalness: 0.29, roughness: 0.34, side: DoubleSide, transparent: true, opacity: 0 });
  m.onBeforeCompile = (shader) => patchTunnel(shader, uniforms, fade);
  m.customProgramCacheKey = () => (fade ? 'zero-tunnel-entrance' : 'zero-tunnel-pulse');
  return m;
};

/**
 * The tunnel the camera falls into at the end of the money beat, with Zero's shader patch (`stack-tunnel-shader.ts`): the
 * travelling pulse, the black bands that leave thin lit rings, the entrance fade of the first copy and the glow at the exit
 * plane. The file's own plane is kept as Zero's exit plane (dark, glowing with the exit colour), 4 units ahead of the camera.
 * `scale` is how much larger than Zero's scene the parent works.
 */
export function buildTunnel(scale: number) {
  const root = new Group();
  root.name = 'zero-tunnel';
  root.visible = false;
  const uniforms = tunnelUniforms();
  uniforms.uBandFreq.value = 1 / (0.67 * scale);
  uniforms.uPlaneGlowWidth.value = 2 * scale;
  const entrance = wall(uniforms, true);
  const material = wall(uniforms, false);
  const planeMat = new MeshStandardMaterial({ color: SCENE_COLOURS.stackShadow, emissive: SCENE_COLOURS.stackTunnelExit, emissiveIntensity: 1, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false });
  let plane: Mesh | null = null;
  const light = new PointLight(SCENE_COLOURS.stackTunnelLight, 0, 120, 1.5);
  root.add(light);
  const zero = createZeroLoader();
  let alive = true;
  zero.loader.load(zeroUrl('models/tunnel_new_new.glb'), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    const model = gltf.scene;
    model.scale.setScalar(0.05);
    let yMin = Infinity;
    let yMax = -Infinity;
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const p = mesh.geometry.attributes.position!;
      for (let i = 0; i < p.count; i += 1) {
        yMin = Math.min(yMin, p.getY(i));
        yMax = Math.max(yMax, p.getY(i));
      }
    });
    uniforms.uFadeYMin.value = yMin;
    uniforms.uFadeYEnd.value = yMin + (yMax - yMin) * 0.2;
    model.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      if (mesh.name.toLowerCase().includes('plane')) plane = mesh;
      else mesh.material = entrance;
    });
    root.add(model);
    model.updateWorldMatrix(true, true);
    if (plane) {
      const p = plane as Mesh;
      root.attach(p);
      p.material = planeMat;
    }
    const box = new Box3().setFromObject(model);
    const depth = box.max.z - box.min.z;
    for (let i = 1; i < COPIES && depth > 0; i += 1) {
      const copy = model.clone();
      copy.position.z += depth * i;
      copy.traverse((o) => {
        if ((o as Mesh).isMesh) (o as Mesh).material = material;
      });
      root.add(copy);
    }
  });
  let last = 0;
  const at = new Vector3();
  return {
    root,
    /**
     * `on` is Zero's step at t >= 0.85; `zoom` the hold's smoothstep (pulse speed x3, gain x4, spacing / 1.3); `cam` Zero's
     * camera z without the hold pull-back and `o` the tunnel's travel, both in Zero's units.
     */
    update(on: boolean, time: number, zoom: number, cam: number, o: number) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      const spacing = PULSE_SPACING / (1 + 0.3 * zoom);
      uniforms.uPulseTime.value += ((PULSE_SPEED * (1 + 2 * zoom)) / spacing) * dt;
      uniforms.uPulseFreq.value = 1 / (spacing * scale);
      uniforms.uPulseGain.value = 3 * (1 + 3 * zoom);
      root.visible = on;
      entrance.opacity = material.opacity = on ? 1 : 0;
      planeMat.opacity = on ? 0.99 : 0;
      light.intensity = on ? 0.1 : 0;
      const local = (zeroZ: number) => zeroZ - (BASE_Z + o);
      if (plane) (plane as Mesh).position.set(0, 0, local(cam + PLANE_AHEAD));
      root.updateWorldMatrix(true, false);
      uniforms.uBandOrigin.value = root.getWorldPosition(at).z;
      uniforms.uPlaneGlowZ.value = root.localToWorld(at.set(0, 0, local(cam - 1.5 * zoom + GLOW_AHEAD))).z;
      uniforms.uPlaneGlowStrength.value = on ? 0.9 : 0;
    },
    dispose() {
      alive = false;
      zero.dispose();
      entrance.dispose();
      material.dispose();
      planeMat.dispose();
      disposeTree(root);
    },
  };
}
