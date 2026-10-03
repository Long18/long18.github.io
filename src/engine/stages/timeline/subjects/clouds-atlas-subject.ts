import {
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Euler,
  Vector3,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { TimelineConfig } from '../timeline-config';
import { buildCloudSpecs } from './cloud-layout';
import { buildCloudsSubject, type CloudsPoseParams, type CloudsSubject } from './clouds-subject';
import {
  CLOUD_CELL_ASPECT,
  createCloudAtlasMaterial,
} from './clouds-atlas-shader';

export const CLOUDS_ATLAS_KIND = 'asset-clouds-atlas';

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

export async function buildCloudsAtlasSubject(
  ctx: StageContext,
  config: TimelineConfig,
): Promise<CloudsSubject> {
  if (!ctx.assets) return buildCloudsSubject(ctx, config);

  let atlas: Texture;
  try {
    atlas = ctx.tracker.track(await ctx.assets.texture('clouds-atlas'));
  } catch {
    return buildCloudsSubject(ctx, config);
  }

  const specs = buildCloudSpecs(
    config.clouds.layerZs,
    config.clouds.layerCounts,
    config.clouds.seed,
  );
  const count = specs.length;
  const geo = ctx.tracker.track(new PlaneGeometry(1, 1));
  const cells = new Float32Array(count);
  const fades = new Float32Array(count);
  specs.forEach((c, i) => {
    cells[i] = c.cell;
  });
  geo.setAttribute('aCell', new InstancedBufferAttribute(cells, 1));
  const fadeAttr = new InstancedBufferAttribute(fades, 1);
  fadeAttr.setUsage(DynamicDrawUsage);
  geo.setAttribute('aFade', fadeAttr);

  const mat = createCloudAtlasMaterial(atlas, ctx.palette, ctx.tracker);
  const mesh = new InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;
  mesh.userData.cloudKind = CLOUDS_ATLAS_KIND;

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
    pose({ flight, thin, time, drift, reducedMotion, camera }: CloudsPoseParams) {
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
          scale.set(c.size * CLOUD_CELL_ASPECT, c.size, 1);
        } else {
          position.set(0, 0, 100);
          scale.set(0, 0, 0);
          quaternion.identity();
        }
        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(i, matrix);
        fades[i] = opacity;
      }
      mesh.instanceMatrix.needsUpdate = true;
      fadeAttr.needsUpdate = true;
      mat.uniforms.uFade.value = 1;
    },
  };
}