import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Texture } from 'three';

import { poseShippedBackdropPlane } from '../shipped-backdrop-layout';
import type { StageContext } from '../../stage-context';
import {
  buildShippedBackdropSubject,
  type ShippedBackdropPose,
  type ShippedBackdropSubject,
} from './backdrop-subject';

export const SHIPPED_BACKDROP_ART_KIND = 'asset-s2-backdrop';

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

  return {
    group,
    pose({ reveal: r }: ShippedBackdropPose) {
      poseShippedBackdropPlane({
        camera,
        group,
        mesh,
        artAspect: aspect,
        reveal: r,
      });
    },
  };
}