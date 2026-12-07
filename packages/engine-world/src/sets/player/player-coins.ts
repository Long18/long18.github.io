import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, Vector3, type Texture } from 'three';

import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/* Zero's coin ring (8 coins round the green hand), from the original page: radius 0.12, coins r 0.03 x 0.005. */
const COUNT = 8;
const RING = 0.12;
const SIDES = Array<string>(COUNT).fill(SCENE_COLOURS.playerCoinSide);
/** Logo cells of `shards-petals-coins.ktx2` (171 px squares at y 1877 of 2048): amazon, nike, windows, meta, google, tesla, IBM, apple. */
const LOGO_X = [0, 171, 986, 1157, 1327, 1498, 1669, 1840];
const ANIM_S = 0.45;

/** Zero's damped elastic ease (`Ty`): overshoots, then settles. */
const elastic = (n: number) => (n >= 1 ? 1 : 2 ** (-8 * n) * Math.sin(((n - 0.225) * 2 * Math.PI) / 0.9) + 1);
const hv = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** The coin ring: coin i opens at t 0.1 + i/160 and closes at 0.4 + i/160; the ring spins faster while scrolling. */
export function buildPlayerCoins() {
  const ring = new Group();
  ring.name = 'zero-coins';
  ring.rotation.z = Math.PI / 2;
  const geometry = new CylinderGeometry(0.03, 0.03, 0.005, 24, 1);
  const caps: MeshBasicMaterial[] = [];
  const coins = SIDES.map((side) => {
    const sideMat = new MeshBasicMaterial({ color: side, toneMapped: false });
    const cap = new MeshBasicMaterial({ transparent: true, toneMapped: false });
    caps.push(cap);
    const mesh = new Mesh(geometry, [sideMat, cap, cap]);
    mesh.rotation.z = Math.PI / 2;
    mesh.rotation.y = Math.random() * Math.PI * 2;
    ring.add(mesh);
    return { mesh, sideMat, r: 0, from: 0, to: 0, start: -1 };
  });
  const owned: Texture[] = [];
  let sheet: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('shards-petals-coins')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      caps.forEach((cap, i) => {
        const logo = tex.clone();
        logo.repeat.set(171 / 2048, 171 / 2048);
        logo.offset.set(LOGO_X[i]! / 2048, 1 - (1877 + 171) / 2048);
        owned.push(logo);
        cap.map = logo;
        cap.needsUpdate = true;
      });
    })
    .catch(() => {});
  const offA = new Vector3(-0.5, 0.1, -0.02);
  const offB = new Vector3(-0.25, 0.1, 0);
  const off = new Vector3();
  let last = 0;
  return {
    ring,
    /** `anchor` is the green hand's world position; `speed` the smoothed scroll speed. */
    update(t: number, time: number, anchor: Vector3, speed: number) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      ring.position.copy(anchor).add(off.copy(offA).lerp(offB, hv(t, 0.1, 0.45)));
      ring.rotation.x += ((10 * Math.PI) / 60) * Math.max(0.3, 1 + Math.abs(speed) * 3) * dt;
      let any = false;
      coins.forEach((c, i) => {
        const want = t >= 0.4 + i * 0.00625 ? 0 : t >= 0.1 + i * 0.00625 ? 1 : 0;
        if (want !== c.to) {
          c.from = c.r;
          c.to = want;
          c.start = time;
        }
        const n = c.start < 0 ? 1 : Math.min(1, (time - c.start) / ANIM_S);
        c.r = c.from + (c.to - c.from) * elastic(n);
        const a = (2 * Math.PI * i) / COUNT;
        c.mesh.position.set(Math.cos(a) * RING * c.r, 0, Math.sin(a) * RING * c.r);
        c.mesh.scale.setScalar(Math.max(0.0001, 0.1 + 0.9 * c.r));
        if (c.r > 0.001) c.mesh.rotation.y += 2 * dt;
        if (c.r > 0.001 || n < 1) any = true;
      });
      ring.visible = any;
    },
    dispose() {
      alive = false;
      geometry.dispose();
      for (const c of coins) c.sideMat.dispose();
      for (const m of caps) m.dispose();
      for (const t of owned) t.dispose();
      sheet?.dispose();
    },
  };
}
