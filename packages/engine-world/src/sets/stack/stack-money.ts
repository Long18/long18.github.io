import { CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, type Texture } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';

import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { buildCertificates } from '@long18/engine-world/sets/stack/stack-certificates';
import { buildClippings } from '@long18/engine-world/sets/stack/stack-clippings';
import { BURN_FRAG, BURN_VERT } from '@long18/engine-world/sets/stack/stack-burn-shader';
import { buildDust } from '@long18/engine-world/sets/stack/stack-dust';
import { buildEmbers } from '@long18/engine-world/sets/stack/stack-embers';
import { buildTunnel } from '@long18/engine-world/sets/stack/stack-tunnel';
import { sceneRgb } from '@long18/styles/scene-rgb';

/** Zero's bills are 0.345 x 0.15 units seen from 0.19 away; this set works 20x larger. */
export const MONEY_SCALE = 20;
const D = Math.PI / 180;

/** Zero's bill table (position, rotation in degrees, scale, burn window), copied from the original page. */
const BILLS = [
  { p: [0.022, 0, 0], r: [0, 0, 0], s: 1, a: 0.3, b: 1.5 },
  { p: [0.2, 0.05, -0.3], r: [15, -25, 35], s: 0.8, a: 0.15, b: 0.9 },
  { p: [-0.2, -0.15, -0.15], r: [-20, 45, -60], s: 0.9, a: 0.25, b: 1.25 },
  { p: [0.1, 0.1, 0.15], r: [25, -45, -40], s: 1, a: 0.1, b: 1.3 },
  { p: [0.05, -0.07, 0.6], r: [-15, 20, 30], s: 0.85, a: 0.2, b: 1.5 },
  { p: [-0.05, 0.3, -0.3], r: [-15, 20, 30], s: 0.85, a: 0.2, b: 1.5 },
  { p: [0.4, -0.2, -0.1], r: [30, -40, 20], s: 0.75, a: 0.35, b: 1.2 },
  { p: [-0.35, 0.25, -0.15], r: [-25, 35, -45], s: 0.7, a: 0.4, b: 1.3 },
  { p: [0.15, -0.3, -0.2], r: [40, -20, 55], s: 0.65, a: 0.45, b: 1.4 },
  { p: [-0.25, 0.15, -0.25], r: [-35, 50, -30], s: 0.72, a: 0.38, b: 1.25 },
] as const;

/** Linear remap of `t` from [a, b] to [0, 1], clamped (Zero's `hv`). */
const hv = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

function billMaterial(seed: number, wave: number) {
  return new ShaderMaterial({
    vertexShader: BURN_VERT,
    fragmentShader: BURN_FRAG,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      uTexture: { value: null as Texture | null },
      uBurnProgress: { value: 0 },
      uBurnScale: { value: 4 },
      uEmberWidth: { value: 0.025 },
      uCharWidth: { value: 0.18 },
      uBurnDirection: { value: 1 }, // out2in: the rim burns first
      uAspect: { value: 2.3 },
      uEmberColor: { value: new Vector3(...sceneRgb('stackEmber', 4)) },
      uEmberTip: { value: new Vector3(...sceneRgb('stackEmberTip', 6)) },
      uCharColor: { value: new Vector3(...sceneRgb('stackShadow')) },
      uSeed: { value: seed },
      uBurnDelay: { value: 0 },
      uBurnSpeed: { value: 1 },
      uTime: { value: 0 },
      uWaveAmp: { value: wave },
      uWaveFreq: { value: 8 },
      // the bill's corner of `leather-money-shreds.ktx2`, turned (texRotate) so the portrait bill lies on its side
      uTexOffset: { value: new Vector2(1474 / 2048, 1 - 1284 / 2048) },
      uTexScale: { value: new Vector2(574 / 2048, 1284 / 2048) },
      uTexRotate: { value: 1 },
    },
  });
}

/** The money beat: ten bills that burn in their own windows and tumble towards the camera, embers, then the clippings. */
export function buildMoney() {
  const root = new Group();
  root.name = 'money';
  root.position.set(0, 1.9, 0);
  root.scale.setScalar(MONEY_SCALE);
  const geometry = new PlaneGeometry(0.345, 0.15, 16, 8);
  const bills = BILLS.map((row, i) => {
    const material = billMaterial(i * 0.33, 0.015);
    const mesh = new Mesh(geometry, material);
    mesh.visible = false; // until the sheet arrives
    mesh.scale.setScalar(row.s);
    root.add(mesh);
    return { row, mesh, material, seed: i * 0.33 };
  });
  // Zero's portal disc: the stage-2 hand seen through the first bill, glued to it at (-0.022, 0, 0.01), gone by t 0.056
  const handTex = new TextureLoader().load(zeroUrl('textures/stage3_money-hand.webp'));
  handTex.colorSpace = SRGBColorSpace;
  const discGeo = new CircleGeometry(0.06, 48);
  const discMat = new MeshBasicMaterial({ map: handTex, transparent: true, depthWrite: false, fog: false, toneMapped: false });
  const disc = new Mesh(discGeo, discMat);
  disc.position.set(-0.022, 0, 0.01);
  disc.scale.set(0.88, 1.05, 1);
  bills[0]!.mesh.add(disc);
  const embers = buildEmbers(MONEY_SCALE);
  root.add(embers.points);
  /*
   * After t 0.35 Zero turns its camera round and flies it down +z (z = 2 + 90a) while the tunnel, certificates and
   * clippings move with o = 67.5a. This camera stays at 2 and looks -z, so those objects ride a group turned round and
   * placed at camera + camZero - o: each keeps its distance from the camera as on the original page.
   */
  const flight = new Group();
  flight.name = 'stack-flight';
  flight.rotation.y = Math.PI;
  const tunnel = buildTunnel(MONEY_SCALE);
  tunnel.root.position.z = 27;
  const certificates = buildCertificates();
  const clippings = buildClippings();
  const dust = buildDust(MONEY_SCALE);
  flight.add(tunnel.root, certificates.root, clippings.root, dust.points);
  root.add(flight);
  let sheet: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('leather-money-shreds')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      for (const b of bills) {
        b.material.uniforms.uTexture!.value = tex;
        b.mesh.visible = true;
      }
      clippings.ready(tex);
    })
    .catch(() => {});
  return {
    root,
    /** `hold` is the end gate's progress: Zero pulls its camera 1.5 back by smoothstep(hold) and speeds the tunnel pulse. */
    update(t: number, time: number, hold = 0) {
      const r = Math.min(t / 0.35, 1);
      for (const [i, b] of bills.entries()) {
        const u = b.material.uniforms;
        u.uBurnProgress!.value = hv(r, b.row.a, b.row.b);
        u.uTime!.value = time;
        if (i === 0) u.uWaveAmp!.value = hv(r, 0.2, 0.4) * 0.015;
        b.mesh.visible = sheet !== null && t < 0.4;
        // tumble towards the camera, as on the original page
        b.mesh.position.set(b.row.p[0], b.row.p[1], b.row.p[2] + r * (0.3 + b.seed * 0.7));
        const k = r * 1.5;
        b.mesh.rotation.set(
          b.row.r[0] * D + Math.sin(b.seed * 6.283 + r * 3) * k,
          b.row.r[1] * D + Math.cos(b.seed * 4.1 + r * 2.5) * k,
          b.row.r[2] * D + Math.sin(b.seed * 3.7 + r * 4) * 0.5 * k,
        );
      }
      discMat.opacity = 1 - hv(t, 0, 0.056);
      disc.visible = discMat.opacity > 0.001;
      embers.update(time, Math.min(hv(t, 0, 0.05), 1 - hv(t, 0.2, 0.35)));
      const a = hv(t, 0.35, 1);
      const camLocal = 0.19 + (2 - 0.19) * r; // this camera, in the money group's units (see stackCameraPath)
      const zoom = hold * hold * (3 - 2 * hold);
      const camZero = t <= 0.35 ? camLocal : 2 + 90 * a - 1.5 * zoom;
      flight.position.z = camLocal + camZero - a * 67.5;
      tunnel.update(t >= 0.85, time, zoom, t <= 0.35 ? camLocal : 2 + 90 * a, a * 67.5);
      certificates.update(t, time);
      dust.update(hv(t, 0.385, 0.455), time);
      clippings.update(t, time);
    },
    dispose() {
      alive = false;
      sheet?.dispose();
      geometry.dispose();
      for (const b of bills) b.material.dispose();
      handTex.dispose();
      discGeo.dispose();
      discMat.dispose();
      embers.dispose();
      tunnel.dispose();
      certificates.dispose();
      dust.dispose();
      clippings.dispose();
      root.clear();
    },
  };
}
