import { Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2, type Object3D, type PerspectiveCamera, type Texture } from 'three';

import { drawStageLine } from '@long18/engine-world/zero/zero-text-canvas';
import { TEXT_FRAG, TEXT_VERT } from '@long18/engine-world/zero/zero-text-shader';
import type { TextLine } from '@long18/engine-world/zero/zero-text-specs';

const DEPTH = 1; // the sprites hang one unit in front of the camera
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * One stage's lines (`lines[i]` for `specs[i]`, the owner's copy) drawn in `colour` with Zero's reveal shader, on the camera:
 * each appears over 4 s (out-expo) while the local scroll is inside its window and wipes away in 0.3 s outside it, laid out
 * by Zero's rules (reference size clamp(min(vw, vh), 1728, 3686)).
 */
export function buildZeroTexts(specs: readonly TextLine[], lines: readonly string[], colour: string, camera: Object3D | undefined) {
  const root = new Group();
  root.name = 'zero-texts';
  root.position.z = -DEPTH;
  const geometry = new PlaneGeometry(1, 1);
  const items = specs.map((s) => {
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
        uAtlasOffset: { value: new Vector2(0, 0) },
        uAtlasScale: { value: new Vector2(1, 1) },
        uNoiseSeed: { value: Math.random() * 8 },
        uAspect: { value: 1 },
        uRotate: { value: 0 },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = 10;
    mesh.frustumCulled = false;
    mesh.visible = false;
    root.add(mesh);
    return { s, mesh, material, texture: null as Texture | null, aspect: 1, p: 0, from: 0, start: -1, want: 0 };
  });
  camera?.add(root);
  let alive = true;
  items.forEach((it, i) => {
    void drawStageLine(lines[i] ?? '', colour)
      .then(({ texture, aspect }) => {
        if (!alive) return texture.dispose();
        it.texture = texture;
        it.aspect = aspect;
        it.material.uniforms.uTexture!.value = texture;
        it.material.uniforms.uAspect!.value = aspect;
      })
      .catch(() => {});
  });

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
        it.mesh.visible = it.p > 0.001 && it.texture !== null;
      }
    },
    shown(on: boolean) {
      root.visible = on;
    },
    dispose() {
      alive = false;
      root.removeFromParent();
      geometry.dispose();
      for (const it of items) {
        it.material.dispose();
        it.texture?.dispose();
      }
    },
  };
}
