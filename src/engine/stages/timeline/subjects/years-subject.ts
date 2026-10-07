import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { TimelineConfig } from '../timeline-config';

type YearMark = {
  mesh: Mesh;
  material: MeshBasicMaterial;
  shown: number;
};

export type YearsPoseParams = {
  progress: number;
  entryIndex: number;
  hideYears: boolean;
  dt: number;
  reducedMotion: boolean;
  camera: PerspectiveCamera;
};

export type YearsSubject = {
  group: Group;
  pose: (params: YearsPoseParams) => void;
};

function smoothstepAspect(aspect: number): number {
  const t = (aspect - 0.7) / 0.6;
  return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
}

function viewHalfExtents(camera: PerspectiveCamera, z: number): { halfW: number; halfH: number } {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const halfH = Math.abs(z) * tan;
  return { halfH, halfW: halfH * camera.aspect };
}

function paintYearsLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  ink: string,
  paper: string,
): void {
  ctx.clearRect(0, 0, 1024, 256);
  ctx.font = '800 190px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 26;
  ctx.strokeStyle = paper;
  ctx.strokeText(text, 512, 134);
  ctx.fillStyle = ink;
  ctx.fillText(text, 512, 134);
}

export function buildYearsSubject(
  ctx: StageContext,
  config: TimelineConfig,
  labels: string[],
): YearsSubject {
  const { palette, tracker } = ctx;
  const group = new Group();
  const sharedGeo = tracker.track(new PlaneGeometry(1, 1));
  const marks: YearMark[] = labels.map((text) => {
    let texture = tracker.track(new CanvasTexture());
    texture.colorSpace = SRGBColorSpace;
    if (typeof document !== 'undefined') {
      const paint = document.createElement('canvas');
      paint.width = 1024;
      paint.height = 256;
      const c = paint.getContext('2d');
      if (c) {
        paintYearsLabel(c, text, palette.ink, palette.paper);
        texture = tracker.track(new CanvasTexture(paint));
        texture.colorSpace = SRGBColorSpace;
      }
    }
    const material = tracker.track(
      new MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const mesh = new Mesh(sharedGeo, material);
    mesh.renderOrder = 10;
    mesh.frustumCulled = false;
    mesh.visible = false;
    group.add(mesh);
    return { mesh, material, shown: 0 };
  });

  const popTau = config.years.popS;

  return {
    group,
    pose({ progress, entryIndex, hideYears, dt, reducedMotion, camera }) {
      const k = smoothstepAspect(camera.aspect);
      // Distance in front of the camera, one unit short of the map (Port path.js `Y`).
      const y = -config.map.z - 1;
      const { halfW, halfH } = viewHalfExtents(camera, y);
      const height = Math.min(0.17 * 2 * halfH, (0.8 * 2 * halfW) / 4) * (0.7 + 0.3 * k);
      const ease = dt > 0 && !reducedMotion ? 1 - Math.exp(-dt / popTau) : 1;
      marks.forEach((m, i) => {
        const goal = !hideYears && i === entryIndex && progress < config.beats.yearsHide ? 1 : 0;
        m.shown += (goal - m.shown) * ease;
        const s = Math.max(m.shown, 0);
        m.mesh.visible = s > 0.004;
        m.material.opacity = Math.min(s * 1.4, 1);
        m.mesh.scale.set(height * 4 * (0.8 + 0.2 * s), height * (0.8 + 0.2 * s), 1);
        m.mesh.position.set(
          0.2 * 2 * halfW * k,
          (0.17 + (0.02 - 0.17) * k) * 2 * halfH,
          -y,
        );
      });
    },
  };
}