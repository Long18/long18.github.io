import { Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2, type Object3D, type PerspectiveCamera, type Texture } from 'three';

import { loadZeroAtlas } from './zero-ktx2';
import { TEXT_FRAG, TEXT_VERT } from './zero-text-shader';
import type { TextSprite } from './zero-text-specs';

const DEPTH = 1; // the sprites hang one unit in front of the camera
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const smooth = (x: number) => x * x * (3 - 2 * x);

// shortcut: the text atlas is loaded once and shared by every stage for the life of the page; free it if pages ever unmount the world
let shared: Promise<Texture> | null = null;
const textAtlas = () => (shared ??= loadZeroAtlas('texts'));

/**
 * Zero's text sprites for one stage, on the camera: each appears over 4 s (out-expo) while the local scroll is inside its
 * window and wipes away in 0.3 s outside it, laid out by Zero's rules (reference size clamp(min(vw, vh), 1728, 3686)).
 */
export function buildZeroTexts(specs: readonly TextSprite[], camera: Object3D | undefined) {
  const root = new Group();
  root.name = 'zero-texts';
  root.position.z = -DEPTH;
  const geometry = new PlaneGeometry(1, 1);
  const items = specs.map((s) => {
    const [x, y, w, h] = s.rect;
    const sw = s.rot ? h : w;
    const sh = s.rot ? w : h;
    const material = new ShaderMaterial({
      vertexShader: TEXT_VERT,
      fragmentShader: TEXT_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTexture: { value: null as Texture | null },
        uMaxBlur: { value: 6 },
        uProgress: { value: 0 },
        uAtlasOffset: { value: new Vector2(x / 2048, 1 - (y + sh) / 2048) },
        uAtlasScale: { value: new Vector2(sw / 2048, sh / 2048) },
        uNoiseSeed: { value: Math.random() * 8 },
        uAspect: { value: w / h },
        uRotate: { value: s.rot ? 1 : 0 },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = 10;
    mesh.frustumCulled = false;
    mesh.visible = false;
    root.add(mesh);
    return { s, mesh, material, aspect: w / h, p: 0, from: 0, start: -1, want: 0 };
  });
  camera?.add(root);
  let alive = true;
  void textAtlas()
    .then((tex) => {
      if (!alive) return;
      for (const it of items) it.material.uniforms.uTexture!.value = tex;
    })
    .catch(() => {});

  const layout = () => {
    const cam = camera as PerspectiveCamera | undefined;
    if (!cam?.isPerspectiveCamera) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const perPx = (2 * DEPTH * Math.tan((cam.fov * Math.PI) / 360)) / vh;
    const a = Math.min(vw, vh);
    const narrow = vw < 768;
    const ref = narrow ? Math.min(1536, Math.max(1000, a)) : Math.min(3686, Math.max(1728, a));
    for (const it of items) {
      const w = it.s.base * ref * (narrow ? 0.85 : 1);
      const h = w / it.aspect;
      let m = narrow ? 0.15 * a * 0.5 : 0.1 * a;
      const v = 0.05 * a;
      let px = 0;
      let py = v / 2;
      if (it.s.anchor === 'tl') {
        px = -vw / 2 + m + w / 2;
        py = vh / 2 - (narrow ? 0.15 * a : m) - h / 2;
      } else if (it.s.anchor === 'bl' || it.s.anchor === 'br') {
        px = (it.s.anchor === 'bl' ? -1 : 1) * (vw / 2 - m - w / 2);
        py = -vh / 2 + (narrow ? 0.15 * a : m) + h / 2 + v;
      } else {
        m = Math.max(m, narrow ? 124 : 116);
      }
      it.mesh.position.set(px * perPx, py * perPx, 0);
      it.mesh.scale.set(w * perPx, h * perPx, 1);
    }
  };

  return {
    root,
    update(t: number, time: number) {
      layout();
      for (const it of items) {
        const want = t >= it.s.from && t < it.s.to ? 1 : 0;
        if (want !== it.want) {
          it.want = want;
          it.from = it.p;
          it.start = time;
        }
        const e = it.start < 0 ? 1 : time - it.start;
        it.p = want ? it.from + (1 - it.from) * outExpo(Math.min(1, e / 4)) : it.from * (1 - smooth(Math.min(1, e / 0.3)));
        it.material.uniforms.uProgress!.value = it.p;
        it.mesh.visible = it.p > 0.001;
      }
    },
    shown(on: boolean) {
      root.visible = on;
    },
    dispose() {
      alive = false;
      root.removeFromParent();
      geometry.dispose();
      for (const it of items) it.material.dispose();
    },
  };
}
