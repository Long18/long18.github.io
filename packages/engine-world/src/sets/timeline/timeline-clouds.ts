import { DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial, Vector2, Vector3, type Texture } from 'three';

import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';

/* Zero's stage 4 cloud deck, from the original page: 17 depth rings (z, count, scale range) and 6 cells of `clouds.ktx2`. */
const RINGS = [
  [-1.5, 1, 1.5, 2.6], [-3, 3, 2.2, 3.8], [-5, 5, 2.8, 5], [-7, 8, 3.6, 6.2], [-9.5, 12, 4.4, 7.4], [-12, 24, 5.2, 8.6],
  [-15, 26, 6, 9.8], [-18, 27, 7, 11], [-21, 27, 8, 12.5], [-24, 25, 9, 14], [-27.5, 22, 10, 15.5], [-31, 18, 11, 17],
  [-34, 15, 12, 18.5], [-37, 12, 13, 20], [-40, 10, 14, 21.5], [-43, 8, 15, 23], [-46, 6, 16, 24.5],
] as const;
const CELLS = [[0, 0, 1019, 570], [1028, 0, 1020, 569], [0, 584, 973, 377], [928, 1076, 1120, 411], [0, 1487, 973, 515], [1053, 1497, 995, 505]] as const;
const FLY = 30;
/** More clouds than Zero's deck, so the card floor behind is covered for most of the stage (owner, 2026-12-03). */
const DENSITY = 1.6;

const VERT = /* glsl */ `
  attribute float aOpacity;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    vUv = uv;
    vOpacity = aOpacity;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uTexScale;
  uniform vec2 uTexOffset;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    vec4 c = texture2D(uMap, vUv * uTexScale + uTexOffset);
    gl_FragColor = vec4(c.rgb, c.a * vOpacity);
    #include <colorspace_fragment>
  }`;

const smooth = (x: number) => x * x * (3 - 2 * x);
const ramp = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

type Cloud = { cell: number; slot: number; x: number; y: number; z: number; w: number; h: number; rot: number; amp: number; freq: number; phase: number };

/** The cloud deck the camera flies through as the stage scrolls (fly = smoothstep(t) x 30), fading as clouds pass it. */
export function buildClouds() {
  const root = new Group();
  root.name = 'zero-clouds';
  const clouds: Cloud[] = [];
  const perCell = CELLS.map(() => 0);
  for (const [z, count, s0, s1] of RINGS) {
    for (let i = 0; i < Math.round(count * DENSITY); i += 1) {
      const cell = Math.floor(Math.random() * CELLS.length);
      const zz = z + (Math.random() - 0.5) * 2;
      const d = Math.abs(zz);
      const w = s0 + Math.random() * (s1 - s0);
      const [, , cw, ch] = CELLS[cell]!;
      clouds.push({ cell, slot: perCell[cell]!++, x: (Math.random() * 2 - 1) * 0.55 * d, y: (Math.random() * 2 - 1) * 0.42 * d, z: zz, w, h: w / (cw / ch), rot: (Math.random() - 0.5) * 0.5, amp: 0.2 + Math.random() * 0.4, freq: 0.25 + Math.random() * 0.45, phase: Math.random() * 6.28 });
    }
  }
  const geometry = new PlaneGeometry(1, 1);
  const materials: ShaderMaterial[] = [];
  const meshes = CELLS.map(([x, y, w, h], c) => {
    const material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: { uMap: { value: null as Texture | null }, uTexScale: { value: new Vector2(w / 2048, h / 2048) }, uTexOffset: { value: new Vector2(x / 2048, 1 - (y + h) / 2048) } },
    });
    materials.push(material);
    const n = Math.max(1, perCell[c]!);
    const mesh = new InstancedMesh(geometry, material, n);
    mesh.geometry = geometry.clone();
    mesh.geometry.setAttribute('aOpacity', new InstancedBufferAttribute(new Float32Array(n), 1));
    mesh.frustumCulled = false;
    mesh.visible = false; // until the atlas arrives
    root.add(mesh);
    return mesh;
  });
  let sheet: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('clouds')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      for (const m of materials) m.uniforms.uMap!.value = tex;
      for (const m of meshes) m.visible = true;
    })
    .catch(() => {});
  const m4 = new Matrix4();
  const q = new Quaternion();
  const p = new Vector3();
  const s = new Vector3();
  const zAxis = new Vector3(0, 0, 1);
  let drift = 0;
  let last = 0;
  return {
    root,
    update(t: number, time: number, speed: number) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      drift += (1.2 + Math.abs(speed) * 3) * dt;
      const fly = smooth(Math.min(1, Math.max(0, t))) * FLY;
      const end = t > 0.9 ? (1 - (t - 0.9) / 0.1) ** 2 : 1;
      for (const c of clouds) {
        const z = c.z - 6 + fly + c.amp * Math.sin(time * c.freq + c.phase);
        const half = Math.abs(c.z) + 6;
        let x = c.x + drift / (Math.abs(c.z) * 0.08 + 1);
        x = ((((x + half) % (2 * half)) + 2 * half) % (2 * half)) - half;
        // gone as it passes the camera, ramps in from far away
        const near = z >= -0.3 ? 0 : ramp(z, -0.3, -2);
        const far = z <= -62 ? 0 : ramp(z, -62, -10);
        const alpha = near * far * end;
        p.set(x, c.y, z);
        q.setFromAxisAngle(zAxis, c.rot);
        s.set(c.w, c.h, 1);
        const mesh = meshes[c.cell]!;
        mesh.setMatrixAt(c.slot, m4.compose(p, q, s));
        (mesh.geometry.getAttribute('aOpacity') as InstancedBufferAttribute).setX(c.slot, alpha);
      }
      for (const mesh of meshes) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.geometry.getAttribute('aOpacity').needsUpdate = true;
      }
    },
    dispose() {
      alive = false;
      geometry.dispose();
      for (const m of meshes) m.geometry.dispose();
      for (const m of materials) m.dispose();
      sheet?.dispose();
      root.clear();
    },
  };
}
