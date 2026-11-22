import { AdditiveBlending, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, SpriteMaterial, type CompressedTexture, type Object3D, type PerspectiveCamera } from 'three';

import { loadZeroAtlas } from '../../zero/zero-ktx2';

/*
 * Zero's garden (table `fx` of the original page): six layers of `garden-godrays.ktx2` (4096 x 2661) drawn over the screen,
 * back to front by depth. Size is rect / 1751 x scale screen heights; `pos` is the centre in screen fractions (y up);
 * `depth` scales the pointer parallax (amplitude 0.07 in stage 1).
 */
const LAYERS = [
  { rect: [2382, 19, 1714, 1714], pos: [0.5, 0.555], scale: 2.01, depth: 1 },
  { rect: [1760, 0, 269, 538], pos: [0.305, 0.54], scale: 1.1, depth: 0.34 },
  { rect: [2048, 0, 325, 629], pos: [0.685, 0.54], scale: 1.03, depth: 0.28 },
  { rect: [0, 1354, 1751, 547], pos: [0.5, 0.28], scale: 1.75, depth: 0.4 },
  { rect: [0, 819, 1751, 531], pos: [0.5, 0.23], scale: 1.82, depth: 0.2 },
  { rect: [0, 2, 1751, 815], pos: [0.5, 0], scale: 1.94, depth: 0 },
].sort((a, b) => b.depth - a.depth);
const RAYS = [0, 1918, 1320, 743] as const; // the first of the three god-ray strips
const FAR = 60; // the layers sit this far out: behind the hands, inside the sky sphere (radius 89 to 90)
const PARALLAX = 0.07;

function rectMaterial(tex: CompressedTexture, [x, y, w, h]: readonly number[], additive = false) {
  const map = tex.clone();
  map.offset.set(x! / 4096, 1 - (y! + h!) / 2661);
  map.repeat.set(w! / 4096, h! / 2661);
  const material = new MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
  if (additive) material.blending = AdditiveBlending;
  return material;
}

/** The garden behind the hands, on the camera, faded in by `show(0..1)`; pink petals drift in front of it. */
export function buildPlayerGarden(camera: Object3D | undefined) {
  const mesh = new Group();
  mesh.name = 'zero-garden';
  mesh.visible = false;
  camera?.add(mesh);
  const geometry = new PlaneGeometry(1, 1);
  const planes: Mesh[] = [];
  const materials: MeshBasicMaterial[] = [];
  let atlas: CompressedTexture | null = null;
  let rays: Mesh | null = null;
  let alive = true;
  let opacity = 0;
  let raysOpacity = 0;
  const applyOpacity = () => {
    for (const m of materials) m.opacity = m.blending === AdditiveBlending ? raysOpacity * 0.8 : opacity;
  };
  void loadZeroAtlas('garden-godrays')
    .then((tex) => {
      if (!alive) return tex.dispose();
      atlas = tex;
      LAYERS.forEach((l, i) => {
        const material = rectMaterial(tex, l.rect);
        const plane = new Mesh(geometry, material);
        plane.position.z = -(FAR - i); // back layers farther out
        plane.frustumCulled = false;
        materials.push(material);
        planes.push(plane);
        mesh.add(plane);
      });
      const rayMat = rectMaterial(tex, RAYS, true);
      rays = new Mesh(geometry, rayMat);
      rays.position.z = -(FAR - 10);
      rays.frustumCulled = false;
      materials.push(rayMat);
      mesh.add(rays);
      applyOpacity();
    })
    .catch(() => {});
  // the pointer, -1..1, drives the parallax as on the original page
  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onMove);
  // Pink petals drift down in front of the garden; they share its fade.
  const petalCanvas = document.createElement('canvas');
  petalCanvas.width = petalCanvas.height = 64;
  const pg = petalCanvas.getContext('2d');
  if (pg) {
    pg.fillStyle = '#f4a3c0';
    pg.beginPath();
    pg.ellipse(32, 32, 14, 26, 0.5, 0, Math.PI * 2);
    pg.fill();
  }
  const petalTex = new CanvasTexture(petalCanvas);
  const petalMats: SpriteMaterial[] = [];
  const drift = Array.from({ length: 36 }, (_, i) => {
    const mat = new SpriteMaterial({ map: petalTex, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    petalMats.push(mat);
    const sprite = new Sprite(mat);
    sprite.scale.setScalar(0.02 + (i % 5) * 0.008);
    mesh.add(sprite);
    return { sprite, x: (((i * 29) % 17) / 17) * 1.7 - 0.85, z: -0.7 - ((i * 13) % 9) * 0.12, phase: i / 36 };
  });
  return {
    mesh,
    tick(time: number) {
      for (const d of drift) {
        const f = (d.phase + time * 0.04) % 1;
        d.sprite.position.set(d.x + Math.sin(time * 0.7 + d.phase * 9) * 0.08, 0.45 - f * 0.9, d.z);
        d.sprite.material.rotation = time * 0.8 + d.phase * 6;
      }
      const cam = camera as PerspectiveCamera | undefined;
      if (!cam?.isPerspectiveCamera) return;
      const tan = Math.tan((cam.fov * Math.PI) / 360);
      planes.forEach((plane, i) => {
        const l = LAYERS[i]!;
        const H = 2 * -plane.position.z * tan;
        const W = H * cam.aspect;
        const [, , w, h] = l.rect;
        plane.scale.set((w! / 1751) * l.scale * H, (h! / 1751) * l.scale * H, 1);
        plane.position.x = (l.pos[0]! - 0.5 + pointer.x * PARALLAX * l.depth * 0.5) * W;
        plane.position.y = (l.pos[1]! - 0.5 + pointer.y * PARALLAX * l.depth * 0.5) * H;
      });
      if (rays) {
        const H = 2 * -rays.position.z * tan;
        rays.scale.set(H * cam.aspect, H, 1);
      }
    },
    /** `amount` fades the garden in (hv(t, 0.5, 0.7)); `raysAmount` the god rays (hv(t, 0.3, 1)). */
    show(amount: number, raysAmount = amount) {
      opacity = amount;
      raysOpacity = raysAmount * amount;
      applyOpacity();
      for (const m of petalMats) m.opacity = amount;
      mesh.visible = amount > 0.01;
    },
    hide() {
      mesh.visible = false;
    },
    dispose() {
      alive = false;
      window.removeEventListener('pointermove', onMove);
      mesh.removeFromParent();
      for (const m of materials) {
        m.map?.dispose();
        m.dispose();
      }
      atlas?.dispose();
      geometry.dispose();
      petalTex.dispose();
      for (const m of petalMats) m.dispose();
    },
  };
}
