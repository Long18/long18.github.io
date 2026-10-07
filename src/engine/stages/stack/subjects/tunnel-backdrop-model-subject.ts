import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import {
  buildTunnelBackdropSubject,
  poseTunnelBackdropTexture,
  type TunnelBackdropSubject,
} from './tunnel-backdrop-subject';

export const TUNNEL_BACKDROP_MODEL_KIND = 'asset-s3-tunnel';

export async function buildTunnelBackdropModelSubject(
  ctx: StageContext,
): Promise<TunnelBackdropSubject> {
  if (!ctx.assets) return buildTunnelBackdropSubject(ctx);

  try {
    const map = ctx.tracker.track(await ctx.assets.texture('s3-tunnel'));
    const material = ctx.tracker.track(
      new MeshBasicMaterial({
        map,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        fog: false,
      }),
    );
    const mesh = new Mesh(ctx.tracker.track(new PlaneGeometry(1, 1)), material);
    mesh.renderOrder = -1_000_000;
    mesh.frustumCulled = false;

    const group = new Group();
    group.userData.backdropKind = TUNNEL_BACKDROP_MODEL_KIND;
    group.add(mesh);

    return {
      group,
      pose(params) {
        poseTunnelBackdropTexture(ctx, group, mesh, map, params, material);
      },
    };
  } catch {
    return buildTunnelBackdropSubject(ctx);
  }
}