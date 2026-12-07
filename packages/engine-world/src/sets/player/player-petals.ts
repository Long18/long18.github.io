import { DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3, type Object3D, type Texture } from 'three';

import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { PETAL_FRAG, PETAL_VERT } from '@long18/engine-world/sets/player/player-petal-shader';

/*
 * Zero's petal swarm (class `tb` of the original page): 450 bent quads in a box (1.7, 0.7, 1.1) centred x -0.5. Each frame
 * the group moves to 0.7 ahead of the camera but keeps the world's axes (Zero copies the position, not the rotation).
 */
const COUNT = 450;
const BOUNDS = new Vector3(1.7, 0.7, 1.1);
const CENTER = new Vector3(-0.5, 0, 0);
/** The twelve petal rects of `shards-petals-coins.ktx2` (2048 space, y from the top). */
const RECTS = [
  [0, 1249, 256, 234], [256, 1249, 256, 311], [0, 1483, 256, 311], [256, 1560, 256, 311], [986, 1243, 256, 311], [1242, 1243, 256, 311],
  [1498, 1243, 256, 311], [1754, 1243, 256, 311], [986, 1560, 256, 311], [1242, 1560, 256, 311], [1498, 1560, 256, 311], [1754, 1560, 256, 311],
].map(([x, y, w, h]) => [x! / 2048, 1 - (y! + h!) / 2048, w! / 2048, h! / 2048]);

/** The petals that swirl in from the right over the garden; `update(entry, dt)` with entry = hv(t, 0.25, 0.85). */
export function buildPetals(camera: Object3D | undefined) {
  const base = new PlaneGeometry(1, 1, 6, 3);
  const pos = base.attributes.position!;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, (x * x + y * y) * 0.6); // bent like a petal
  }
  base.computeVertexNormals();
  const geometry = new InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute('position', base.attributes.position!);
  geometry.setAttribute('normal', base.attributes.normal!);
  geometry.setAttribute('uv', base.attributes.uv!);
  geometry.instanceCount = COUNT;
  const offset = new Float32Array(COUNT * 3);
  const velocity = new Float32Array(COUNT * 3);
  const phase = new Float32Array(COUNT);
  const rect = new Float32Array(COUNT * 4);
  const scale = new Float32Array(COUNT);
  const spin = new Float32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i += 1) {
    offset.set([CENTER.x + (Math.random() * 2 - 1) * BOUNDS.x, (Math.random() * 2 - 1) * BOUNDS.y, (Math.random() * 2 - 1) * BOUNDS.z], i * 3);
    const v = 0.07 + Math.random() * (0.18 - 0.07);
    velocity.set([-v * 1.732 + (Math.random() - 0.5) * 0.08, -v, (Math.random() - 0.5) * 0.08], i * 3);
    phase[i] = Math.random() * Math.PI * 2;
    rect.set(RECTS[Math.floor(Math.random() * RECTS.length)]!, i * 4);
    scale[i] = 0.0084 + Math.random() * (0.06 - 0.0084);
    spin.set([0.3 + Math.random() * 0.9, 0.3 + Math.random() * 0.9], i * 2);
  }
  geometry.setAttribute('aOffset', new InstancedBufferAttribute(offset, 3));
  geometry.setAttribute('aVelocity', new InstancedBufferAttribute(velocity, 3));
  geometry.setAttribute('aPhase', new InstancedBufferAttribute(phase, 1));
  geometry.setAttribute('aPetalRect', new InstancedBufferAttribute(rect, 4));
  geometry.setAttribute('aScale', new InstancedBufferAttribute(scale, 1));
  geometry.setAttribute('aRotSpeed', new InstancedBufferAttribute(spin, 2));
  const material = new ShaderMaterial({
    vertexShader: PETAL_VERT,
    fragmentShader: PETAL_FRAG,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { uTime: { value: 0 }, uSwirlTime: { value: 0 }, uAtlas: { value: null as Texture | null }, uBounds: { value: BOUNDS }, uBoundsCenter: { value: CENTER }, uOpacity: { value: 1 }, uEntry: { value: 0 } },
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  (camera?.parent ?? camera)?.add(mesh);
  const ahead = new Vector3();
  const turn = new Quaternion();
  let sheet: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('shards-petals-coins')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      material.uniforms.uAtlas!.value = tex;
    })
    .catch(() => {});
  return {
    mesh,
    update(entry: number, dt: number, on: boolean) {
      const e = Math.min(1, Math.max(0, entry));
      material.uniforms.uTime!.value += dt;
      material.uniforms.uSwirlTime!.value += dt * e * e * (3 - 2 * e);
      material.uniforms.uEntry!.value = e;
      mesh.visible = on && sheet !== null;
      if (mesh.visible && camera) {
        camera.getWorldQuaternion(turn);
        camera.getWorldPosition(mesh.position).add(ahead.set(0, 0, -0.7).applyQuaternion(turn));
      }
    },
    dispose() {
      alive = false;
      mesh.removeFromParent();
      base.dispose();
      geometry.dispose();
      material.dispose();
      sheet?.dispose();
    },
  };
}
