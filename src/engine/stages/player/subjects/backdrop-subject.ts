import {
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three';

import type { StageContext } from '../../stage-context';
import { backdropLayerPlaneSize, viewRectAt } from './backdrop-model-subject';

export type BackdropLayerPose = {
  parallaxX: number;
  parallaxY: number;
  scrollLift: number;
  breathY: number;
};

export type BackdropSubject = {
  group: Group;
  pose: (params: BackdropLayerPose) => void;
};

type PrimitiveLayer = {
  mesh: Mesh;
  depth: number;
  anchor: 'cover' | 'bottom';
  height: number;
  parallax: number;
  aspect: number;
};

function posePrimitiveBackdrop(
  camera: PerspectiveCamera,
  group: Group,
  layers: PrimitiveLayer[],
  parallaxX: number,
  parallaxY: number,
  scrollLift: number,
  breathY: number,
): void {
  const groupQuat = new Quaternion();
  const groupScale = new Vector3();
  const centre = new Vector3();

  camera.updateMatrixWorld();
  camera.matrixWorld.decompose(group.position, groupQuat, groupScale);
  group.quaternion.copy(groupQuat);
  const rigX = Math.max(-1, Math.min(1, parallaxX));
  const rigY = Math.max(-1, Math.min(1, parallaxY + scrollLift * 0.5 + breathY * 0.2));
  const originZ = camera.getWorldPosition(centre).length();

  for (const layer of layers) {
    const distance = originZ + layer.depth;
    const r = viewRectAt(camera, distance);
    const w = r.x1 - r.x0;
    const h = r.y1 - r.y0;
    const { pw, ph } = backdropLayerPlaneSize({
      viewW: w,
      viewH: h,
      aspect: layer.aspect,
      anchor: layer.anchor,
      height: layer.height,
      parallax: layer.parallax,
    });
    const shiftX = -rigX * layer.parallax * w;
    const shiftY = rigY * layer.parallax * h;
    const cy =
      layer.anchor === 'bottom' ? r.y0 - layer.parallax * h + ph / 2 : (r.y0 + r.y1) / 2;
    const mx = (r.x0 + r.x1) / 2;
    const my = (r.y0 + r.y1) / 2;
    layer.mesh.scale.set(pw, ph, 1);
    layer.mesh.position.set(mx + shiftX, my + (cy + shiftY - my), -distance);
  }
}

export function buildBackdropSubject(ctx: StageContext): BackdropSubject {
  const { palette, tracker, camera } = ctx;

  const layers: PrimitiveLayer[] = [];
  const specs = [
    // A paper field in place of Port's painted plates (s1-sky, s1-hills-*), which stay unmounted.
    { color: palette.paper, depth: 14, anchor: 'cover' as const, height: 1, parallax: 0.012, aspect: 16 / 9 },
    { color: palette.paperSunk, depth: 10, anchor: 'bottom' as const, height: 0.42, parallax: 0.028, aspect: 3 },
    { color: palette.paperSunk, depth: 7, anchor: 'bottom' as const, height: 0.36, parallax: 0.05, aspect: 3 },
    { color: palette.paper, depth: 4, anchor: 'bottom' as const, height: 0.2, parallax: 0.07, aspect: 3 },
  ];

  const group = new Group();
  const sharedGeo = tracker.track(new PlaneGeometry(1, 1));
  for (const spec of specs) {
    const mat = tracker.track(
      new MeshStandardMaterial({ color: spec.color, roughness: 1 }),
    );
    const mesh = new Mesh(sharedGeo, mat);
    mesh.frustumCulled = false;
    layers.push({
      mesh,
      depth: spec.depth,
      anchor: spec.anchor,
      height: spec.height,
      parallax: spec.parallax,
      aspect: spec.aspect,
    });
    group.add(mesh);
  }

  return {
    group,
    pose(params) {
      posePrimitiveBackdrop(camera, group, layers, params.parallaxX, params.parallaxY, params.scrollLift, params.breathY);
    },
  };
}