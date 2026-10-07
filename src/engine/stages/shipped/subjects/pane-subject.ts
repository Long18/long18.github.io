import {
  Euler,
  Group,
  Mesh,
  PlaneGeometry,
  Quaternion,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { ShippedConfig } from '../shipped-config';
import { layoutFrameView, layoutPaneMesh, seededRandom } from '../shipped-motion';
import { createPaneGlassMaterial, type PaneGlassMaterial } from './pane-glass-material';

export type PanePoseParams = {
  scrollEased: number;
  currentFeatured: number;
  held: number;
  energy: number;
  time: number;
  dt: number;
  reducedMotion: boolean;
  narrowFactor: number;
};

export type PaneSubject = {
  group: Group;
  paneCount: number;
  heroMesh: () => Mesh | null;
  pickables: () => Mesh[];
  pokeFlip: (index: number) => void;
  pose: (params: PanePoseParams) => void;
};

type PaneState = {
  tex: number;
  back: boolean;
  mesh: Mesh;
  material: PaneGlassMaterial;
  aspect: number;
  z: number;
  height: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  q0: Quaternion;
  q1: Quaternion;
  wobble: [number, number, number];
  phase: [number, number, number];
  amp: number;
  focus: number;
  hot: number;
  kick: number;
};

export function buildPaneSubject(
  ctx: StageContext,
  config: ShippedConfig,
  paneColors: string[],
  coverMaps: (Texture | undefined)[] = [],
): PaneSubject {
  const { palette, tracker, camera } = ctx;
  const random = seededRandom(7);
  const spread = (n: number) => (random() * 2 - 1) * n;
  const panes: PaneState[] = [];
  const sharedGeo = tracker.track(new PlaneGeometry(1, 1, 1, 1));
  const group = new Group();
  const total = config.panes.front + config.panes.back;

  const eulerQuat = (a: [number, number, number]) =>
    new Quaternion().setFromEuler(new Euler(spread(a[0]), spread(a[1]), spread(a[2])));

  for (let i = 0; i < total; i += 1) {
    const back = i >= config.panes.front;
    const tex = i < 3 ? i : i % 3;
    const color = paneColors[tex] ?? palette.inkRaised;
    // Every cover in turn; panes 0-2 get the featured covers in card order.
    const paneMap = coverMaps.length ? coverMaps[i % coverMaps.length] : undefined;
    const img = paneMap?.image as { width?: number; height?: number } | undefined;
    const aspect =
      img?.width && img.height ? img.width / img.height : 0.75;
    const material = createPaneGlassMaterial(ctx, {
      map: paneMap,
      solidColor: color,
      aspect,
      seed: random() * 6,
    });
    const mesh = new Mesh(sharedGeo, material);
    mesh.frustumCulled = false;
    // Each pane keeps its own random depth and size; the focus pull brings the hero forward.
    const z = back ? -3.2 + random() * 2.6 : 0.8 + random() * 2.2;
    const height = back ? 0.2 + random() * 0.16 : 0.26 + random() * 0.18;
    const pane: PaneState = {
      tex,
      back,
      mesh,
      material,
      aspect,
      z,
      height,
      x0: spread(1),
      x1: spread(1),
      y0: -(0.15 + 0.95 * random()),
      y1: 0.15 + 0.95 * random(),
      q0: eulerQuat([0.5, 0.7, 0.3]),
      q1: eulerQuat([0.5, 0.7, 0.3]),
      wobble: [0.15 + 0.3 * random(), 0.15 + 0.3 * random(), 0.15 + 0.3 * random()],
      phase: [random() * 6.28, random() * 6.28, random() * 6.28],
      amp: (4 + 8 * random()) * (Math.PI / 180),
      focus: 0,
      hot: 0,
      kick: 1,
    };
    mesh.name = `pane-${i}`;
    mesh.userData.pickId = `pane-${i}`;
    panes.push(pane);
    group.add(mesh);
  }

  const slerped = new Quaternion();
  const aim = new Quaternion();
  const wobbleQ = new Quaternion();
  const euler = new Euler();
  const faceQ = new Quaternion().setFromEuler(new Euler(0.06, 0.2, -0.03));
  let heroIndex = 0;

  return {
    group,
    paneCount: panes.length,
    heroMesh: () => panes[heroIndex]?.mesh ?? null,
    pickables: () => {
      const hero = panes[heroIndex]?.mesh;
      if (!hero) return panes.map((pane) => pane.mesh);
      const rest = panes.filter((_, index) => index !== heroIndex).map((pane) => pane.mesh);
      return [hero, ...rest];
    },
    pokeFlip(index) {
      if (index < 0 || index >= panes.length) return;
      panes[index].kick = 0;
    },
    pose({ scrollEased, currentFeatured, held, energy, time, dt, reducedMotion }) {
      const frame = layoutFrameView(camera.fov, camera.aspect, config.panes.zCamera);
      const focusK = dt > 0 ? 1 - Math.exp(-dt / 0.35) : 1;
      const kickStep = reducedMotion ? 1 : dt > 0 ? dt / 0.7 : 0;
      if (currentFeatured >= 0 && currentFeatured < 3) {
        heroIndex = currentFeatured;
      }

      for (let index = 0; index < panes.length; index += 1) {
        const pane = panes[index];
        const isHero = pane.tex === currentFeatured && !pane.back && index < 3;
        pane.focus += ((isHero ? 1 : 0) - pane.focus) * focusK;
        pane.kick = Math.min(pane.kick + kickStep, 1);
        const f = pane.focus;

        const laid = layoutPaneMesh({
          pane,
          scrollEased,
          focus: f,
          held,
          hot: pane.hot,
          frame,
          zCamera: config.panes.zCamera,
          time,
          phaseY: pane.phase[1],
          reducedMotion,
        });
        pane.mesh.scale.set(laid.scaleX, laid.scaleY, 1);
        pane.mesh.position.set(laid.x, laid.y, laid.z);

        slerped.slerpQuaternions(pane.q0, pane.q1, scrollEased);
        aim.slerpQuaternions(slerped, faceQ, f * 0.85);
        const w =
          reducedMotion ? 0 : pane.amp * (1 + 2 * held + 0.6 * energy) * (1 - 0.6 * f);
        euler.set(
          Math.sin(time * Math.PI * 2 * pane.wobble[0] + pane.phase[0]) * w,
          Math.sin(time * Math.PI * 2 * pane.wobble[1] + pane.phase[1]) * w,
          Math.sin(time * Math.PI * 2 * pane.wobble[2] + pane.phase[2]) * w * 0.6,
        );
        wobbleQ.setFromEuler(euler);
        pane.mesh.quaternion.copy(aim).multiply(wobbleQ);
        if (pane.kick < 1) pane.mesh.rotateY(Math.PI * 2 * (1 - (1 - pane.kick) ** 2));

        const u = pane.material.uniforms;
        u.uTime.value = time;
        u.uBright.value = (pane.back ? 0.9 : 1) * (1 + 0.5 * f + 0.15 * pane.hot + 0.2 * held);
        u.uOpacity.value = pane.back ? 0.62 + 0.15 * f : 0.95;
      }
    },
  };
}