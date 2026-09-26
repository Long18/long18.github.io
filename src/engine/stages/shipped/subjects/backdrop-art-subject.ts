import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Vector3,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import {
  buildShippedBackdropSubject,
  type ShippedBackdropPose,
  type ShippedBackdropSubject,
} from './backdrop-subject';

export const SHIPPED_BACKDROP_ART_KIND = 'asset-s2-backdrop';

const BACKDROP_DEPTH = 14;

function viewRectAt(camera: PerspectiveCamera, distance: number) {
  const corner = new Vector3();
  corner.set(-1, -1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  const x0 = corner.x;
  const y0 = corner.y;
  corner.set(1, 1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
  corner.multiplyScalar(distance / -corner.z);
  return { x0, y0, x1: corner.x, y1: corner.y };
}

export async function buildShippedBackdropArtSubject(
  ctx: StageContext,
): Promise<ShippedBackdropSubject> {
  if (!ctx.assets) return buildShippedBackdropSubject(ctx);

  let map: Texture;
  try {
    map = ctx.tracker.track(await ctx.assets.texture('s2-backdrop'));
  } catch {
    return buildShippedBackdropSubject(ctx);
  }

  const { camera, tracker } = ctx;
  const image = map.image as { width: number; height: number } | undefined;
  const aspect = image?.width && image.height ? image.width / image.height : 16 / 9;
  const geo = tracker.track(new PlaneGeometry(1, 1));
  const mat = tracker.track(
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1_000_000;

  const group = new Group();
  group.userData.shippedBackdropKind = SHIPPED_BACKDROP_ART_KIND;
  group.add(mesh);

  const centre = new Vector3();

  return {
    group,
    pose({ reveal: r }: ShippedBackdropPose) {
      camera.updateMatrixWorld();
      const originZ = camera.getWorldPosition(centre).length();
      const distance = originZ + BACKDROP_DEPTH;
      const rect = viewRectAt(camera, distance);
      const w = rect.x1 - rect.x0;
      const h = rect.y1 - rect.y0;
      const room = 1.03;
      const fit = Math.max((w * room) / aspect, h * room);
      const pw = fit * aspect;
      const ph = fit;
      const mx = (rect.x0 + rect.x1) / 2;
      const my = (rect.y0 + rect.y1) / 2;
      const lift = r * 0.15 - 0.1 * (1 - r);
      mesh.scale.set(pw, ph, 1);
      mesh.position.set(mx, my + lift, -distance);
      group.position.y = 0;
    },
  };
}