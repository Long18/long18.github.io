import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import { beatWindow } from '../../beat-window';
import type { StageContext } from '../../stage-context';
import {
  buildTunnelBackdropSubject,
  type TunnelBackdropPoseParams,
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
      }),
    );
    const mesh = new Mesh(ctx.tracker.track(new PlaneGeometry(14, 8)), material);
    mesh.position.z = -8;

    const group = new Group();
    group.userData.backdropKind = TUNNEL_BACKDROP_MODEL_KIND;
    group.add(mesh);

    return {
      group,
      pose({ progress, dim, hold, flight }: TunnelBackdropPoseParams) {
        const dimAmt = beatWindow(progress, dim.from, dim.to) * 0.4;
        const level = Math.min(0.5 * (1 - dimAmt) + 0.4 * hold + 0.5 * flight, 1);
        material.opacity = 0.5 * level;
      },
    };
  } catch {
    return buildTunnelBackdropSubject(ctx);
  }
}