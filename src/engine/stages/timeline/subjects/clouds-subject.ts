import {
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Euler,
  Vector3,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { TimelineConfig } from '../timeline-config';
import { buildCloudSpecs } from './cloud-layout';

export type CloudsPoseParams = {
  flight: number;
  thin: number;
  time: number;
  drift: number;
  reducedMotion: boolean;
  camera: PerspectiveCamera;
};

export type CloudsSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: CloudsPoseParams) => void;
};

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (span === 0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / span);
  return t * t * (3 - 2 * t);
}

function viewHalfExtents(camera: PerspectiveCamera, depth: number): { halfW: number; halfH: number } {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const halfH = depth * tan;
  return { halfH, halfW: halfH * camera.aspect };
}

export function buildCloudsSubject(ctx: StageContext, config: TimelineConfig): CloudsSubject {
  const { palette, tracker } = ctx;
  const specs = buildCloudSpecs(
    config.clouds.layerZs,
    config.clouds.layerCounts,
    config.clouds.seed,
  );
  const count = specs.length;

  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      depthTest: false,
    }),
  );
  const geo = tracker.track(new PlaneGeometry(1, 1));
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

  const matrix = new Matrix4();
  const position = new Vector3();
  const quaternion = new Quaternion();
  const scale = new Vector3();
  const spin = new Euler();

  const group = new Group();
  group.add(mesh);

  return {
    group,
    instanceCount: count,
    pose({ flight, thin, time, drift, reducedMotion, camera }) {
      let avgOpacity = 0;
      for (let i = 0; i < count; i += 1) {
        const c = specs[i];
        const z =
          c.baseZ -
          6 +
          config.clouds.flyDistance * flight +
          (reducedMotion ? 0 : Math.sin(time * c.bob[1] + c.bob[2]) * c.bob[0]);
        const depth = -z;
        let opacity = 0;
        if (depth > 0.3) {
          const reach = Math.max(Math.abs(c.baseZ - 6 + config.clouds.flyDistance * 0.5), 4);
          const { halfW: reachW, halfH: reachH } = viewHalfExtents(camera, reach);
          const w = reachW * 2.2;
          const half = w + c.size;
          let x = c.nx * w + (drift + c.offset) / (depth * 0.08 + 1);
          x = ((((x + half) % (2 * half)) + 2 * half) % (2 * half)) - half;
          const y = c.ny * reachH * 1.9;
          const near = smoothstep(0.3, 2, depth);
          const far = smoothstep(0, 52, 62 - depth);
          const { halfW } = viewHalfExtents(camera, depth);
          const edge = 1 - smoothstep(0.9, 1.5, Math.abs(x) / (halfW + c.size * 0.5));
          opacity = near * far * edge * thin * 0.8;
          position.set(x, y, z);
          spin.set(0, 0, c.roll);
          quaternion.setFromEuler(spin);
          scale.set(c.size * 1.12, c.size, 1);
        } else {
          position.set(0, 0, 100);
          scale.set(0, 0, 0);
          quaternion.identity();
        }
        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(i, matrix);
        avgOpacity += opacity;
      }
      mesh.instanceMatrix.needsUpdate = true;
      mat.opacity = count > 0 ? Math.min(0.95, 0.5 + avgOpacity / count) : 0;
    },
  };
}