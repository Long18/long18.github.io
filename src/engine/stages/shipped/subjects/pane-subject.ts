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
import { layoutFrameView, seededRandom } from '../shipped-motion';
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
  kick: number;
};

export function buildPaneSubject(
  ctx: StageContext,
  config: ShippedConfig,
  paneColors: string[],
  featuredMaps?: Texture[],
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
    const paneMap = featuredMaps?.[tex];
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
    let z = back ? -3.2 + random() * 2.6 : 0.8 + random() * 2.2;
    let height = back ? 0.2 + random() * 0.16 : 0.26 + random() * 0.18;
    if (i < 3) {
      z = 1.2 + i * 0.5;
      height = 0.3 + 0.03 * i;
    }
    const pane: PaneState = {
      tex,
      back: back && i >= 3,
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

  return {
    group,
    paneCount: panes.length,
    pickables: () => panes.map((pane) => pane.mesh),
    pokeFlip(index) {
      if (index < 0 || index >= panes.length) return;
      panes[index].kick = 0;
    },
    pose({ scrollEased, currentFeatured, held, energy, time, dt, reducedMotion, narrowFactor }) {
      const frame = layoutFrameView(camera.fov, camera.aspect, config.panes.zCamera);
      const zCam = config.panes.zCamera;
      const focusK = dt > 0 ? 1 - Math.exp(-dt / 0.35) : 1;
      const kickStep = reducedMotion ? 1 : dt > 0 ? dt / 0.7 : 0;

      for (let index = 0; index < panes.length; index += 1) {
        const pane = panes[index];
        const isHero = pane.tex === currentFeatured && !pane.back && index < 3;
        pane.focus += ((isHero ? 1 : 0) - pane.focus) * focusK;
        pane.kick = Math.min(pane.kick + kickStep, 1);
        const f = pane.focus;

        const z = pane.z + f * (3.4 - pane.z) + held * 0.7 * (pane.back ? 0.3 : 1);
        const dist = zCam - z;
        const vh = 2 * dist * frame.tan;
        const vw = vh * frame.aspect;
        const nx = pane.x0 + (pane.x1 - pane.x0) * scrollEased;
        const ny = pane.y0 + (pane.y1 - pane.y0) * scrollEased;
        const x = nx * 0.5 * vw * (1 - f * 0.35) - 0.18 * vw * frame.near * f;
        const y =
          ny * 0.42 * vh +
          (0.12 + (-0.04 - 0.12) * frame.near) * vh * f +
          (reducedMotion ? 0 : Math.sin(time * 0.6 + pane.phase[1]) * 0.012 * vh);
        const baseH = pane.height * 0.68 * (0.65 + 0.35 * frame.near);
        const height =
          vh *
          (baseH + (0.4 * (0.5 + 0.5 * frame.near) - baseH) * f) *
          (1 + 0.05 * held);
        pane.mesh.scale.set(height * pane.aspect, height, 1);
        pane.mesh.position.set(x, y, z);

        slerped.slerpQuaternions(pane.q0, pane.q1, scrollEased);
        aim.slerpQuaternions(slerped, faceQ, f * 0.85 * narrowFactor);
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
        u.uBright.value = (pane.back ? 0.9 : 1) * (1 + 0.5 * f + 0.2 * held);
        u.uOpacity.value = pane.back ? 0.62 + 0.15 * f : 0.95;
      }
    },
  };
}