import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { BackdropSubject } from './backdrop-subject';

type LayerSpec = {
  id: 's1-sky' | 's1-hills-far' | 's1-hills-near' | 's1-foreground';
  depth: number;
  anchor: 'cover' | 'bottom';
  height: number;
  parallax: number;
};

const LAYER_SPECS: LayerSpec[] = [
  { id: 's1-sky', depth: 14, anchor: 'cover', height: 1, parallax: 0.012 },
  { id: 's1-hills-far', depth: 10, anchor: 'bottom', height: 0.42, parallax: 0.028 },
  { id: 's1-hills-near', depth: 7, anchor: 'bottom', height: 0.36, parallax: 0.05 },
  { id: 's1-foreground', depth: 4, anchor: 'bottom', height: 0.2, parallax: 0.07 },
];

export function viewRectAt(camera: PerspectiveCamera, distance: number) {
  const corner = new Vector3();
  corner.set(-1, -1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  const x0 = corner.x;
  const y0 = corner.y;
  corner.set(1, 1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  return { x0, y0, x1: corner.x, y1: corner.y };
}

export type BackdropLayerSizeInput = {
  viewW: number;
  viewH: number;
  aspect: number;
  anchor: 'cover' | 'bottom';
  height: number;
  parallax: number;
};

/** Port `portVfx.backdropStack` plane sizing (aspect in, plane size out). */
export function backdropLayerPlaneSize(input: BackdropLayerSizeInput): { pw: number; ph: number } {
  const { viewW, viewH, aspect, anchor, height, parallax } = input;
  const room = 1 + 2 * parallax;
  if (anchor === 'bottom') {
    const ph = Math.max(height * viewH, (viewW * room) / aspect);
    return { pw: ph * aspect, ph };
  }
  const fit = Math.max((viewW * room) / aspect, viewH * room);
  return { pw: fit * aspect, ph: fit };
}

export async function buildBackdropModelSubject(ctx: StageContext): Promise<BackdropSubject> {
  if (!ctx.assets) throw new Error('assets required');
  const { camera, tracker } = ctx;
  const sharedGeo = tracker.track(new PlaneGeometry(1, 1));

  const items: Array<{
    mesh: Mesh;
    spec: LayerSpec;
    aspect: number;
  }> = [];

  const group = new Group();
  for (const [index, spec] of LAYER_SPECS.entries()) {
    const map = tracker.track(await ctx.assets.texture(spec.id));
    const image = (map as Texture).image as { width: number; height: number } | undefined;
    const aspect = image?.width && image.height ? image.width / image.height : 16 / 9;
    const mat = tracker.track(
      new MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
      }),
    );
    const mesh = new Mesh(sharedGeo, mat);
    mesh.renderOrder = -1_000_000 + index;
    mesh.frustumCulled = false;
    group.add(mesh);
    items.push({ mesh, spec, aspect });
  }

  const centre = new Vector3();
  const groupQuat = new Quaternion();
  const groupScale = new Vector3();

  return {
    group,
    pose({ parallaxX, parallaxY, scrollLift, breathY }) {
      camera.updateMatrixWorld();
      camera.matrixWorld.decompose(group.position, groupQuat, groupScale);
      group.quaternion.copy(groupQuat);
      const rigX = Math.max(-1, Math.min(1, parallaxX));
      const rigY = Math.max(-1, Math.min(1, parallaxY + scrollLift * 0.5 + breathY * 0.2));
      const originZ = camera.getWorldPosition(centre).length();

      for (const { mesh, spec, aspect } of items) {
        const distance = originZ + spec.depth;
        const r = viewRectAt(camera, distance);
        const w = r.x1 - r.x0;
        const h = r.y1 - r.y0;
        const { pw, ph } = backdropLayerPlaneSize({
          viewW: w,
          viewH: h,
          aspect,
          anchor: spec.anchor,
          height: spec.height,
          parallax: spec.parallax,
        });
        const shiftX = -rigX * spec.parallax * w;
        const shiftY = rigY * spec.parallax * h;
        const cy =
          spec.anchor === 'bottom' ? r.y0 - spec.parallax * h + ph / 2 : (r.y0 + r.y1) / 2;
        const mx = (r.x0 + r.x1) / 2;
        const my = (r.y0 + r.y1) / 2;
        mesh.scale.set(pw, ph, 1);
        mesh.position.set(mx + shiftX, my + (cy + shiftY - my), -distance);
      }
    },
  };
}