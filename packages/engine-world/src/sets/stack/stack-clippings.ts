import { DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, type Texture } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { CLIP_FRAG, CLIP_VERT } from '@long18/engine-world/sets/stack/stack-clip-shader';

/* Zero's six money clippings (tables `tS` and `nS` of the original page): rect in `leather-money-shreds.ktx2`, then pose. */
const CLIPS = [
  { r: [0, 0, 492, 912], p: [0.25, -0.15, 12], rot: [3.3, 0.1, 3.19], s: 0.3 },
  { r: [492, 0, 492, 912], p: [-0.2, 0.25, 13.5], rot: [3, -0.3, 3.34], s: 0.28 },
  { r: [982, 0, 492, 912], p: [0.3, -0.2, 15], rot: [3.5, 0.4, 2.99], s: 0.25 },
  { r: [0, 911, 491, 1137], p: [-0.3, 0.35, 16.5], rot: [2.9, -0.2, 3.44], s: 0.3 },
  { r: [492, 913, 490, 1135], p: [0.2, -0.25, 18], rot: [3.4, 0.3, 3.04], s: 0.26 },
  { r: [983, 912, 491, 911], p: [-0.2, 0.1, 19.5], rot: [3.1, -0.5, 3.39], s: 0.28 },
] as const;

/** The money clippings that float past after the burn, waving, fading in at t 0.385; `ready(sheet)` once the atlas is here. */
export function buildClippings() {
  const root = new Group();
  root.name = 'zero-clippings';
  root.visible = false;
  const geometry = new PlaneGeometry(1, 1.8, 16, 16);
  const matcap = new TextureLoader().load(zeroUrl('textures/matcap-certificate.webp'));
  matcap.colorSpace = SRGBColorSpace;
  const items = CLIPS.map((c) => {
    const [x, y, w, h] = c.r;
    const seed = Math.random();
    const material = new ShaderMaterial({
      vertexShader: CLIP_VERT,
      fragmentShader: CLIP_FRAG,
      transparent: true,
      side: DoubleSide,
      uniforms: {
        uTexture: { value: null as Texture | null },
        uMatcap: { value: matcap },
        uWaviness: { value: 0.012 + Math.random() * 0.008 },
        uTime: { value: 0 },
        uSeed: { value: seed },
        uOpacity: { value: 0 },
        uMatcapStrength: { value: 1 },
        uBrightness: { value: 1 },
        uTexOffset: { value: new Vector2(x / 2048, 1 - (y + h) / 2048) },
        uTexScale: { value: new Vector2(w / 2048, h / 2048) },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.position.set(c.p[0], c.p[1], c.p[2]);
    mesh.scale.set(c.s, (c.s * 0.5555555555555556) / (w / h), c.s);
    root.add(mesh);
    return { c, mesh, material, seed };
  });
  return {
    root,
    ready(sheet: Texture) {
      for (const it of items) it.material.uniforms.uTexture!.value = sheet;
    },
    update(t: number, time: number) {
      const opacity = Math.min(1, Math.max(0, (t - 0.385) / 0.07));
      root.visible = opacity > 0.001;
      for (const it of items) {
        const [a, b, c] = it.c.rot;
        it.mesh.rotation.set(a + Math.sin(time * 0.3 + it.seed * 6.283) * 0.12, b + Math.sin(time * 0.25 + it.seed * 4.1) * 0.15, c + Math.sin(time * 0.2 + it.seed * 3.7) * 0.08);
        it.material.uniforms.uOpacity!.value = opacity;
        it.material.uniforms.uTime!.value = time;
      }
    },
    dispose() {
      geometry.dispose();
      matcap.dispose();
      for (const it of items) it.material.dispose();
    },
  };
}
