import { Box3, Group, Object3D } from 'three';

import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';
import {
  buildWorkshopSubject,
  type WorkshopPoseParams,
  type WorkshopSubject,
} from './workshop-subject';
import { trackSceneDisposables } from '../../track-scene-disposables';

export const WORKSHOP_MODEL_KIND = 'asset-hexagon-forge';

function pickNamedPiece(root: Object3D, name: string): Object3D | null {
  const named = root.getObjectByName(name);
  if (named) return named;
  let fallback: Object3D | null = null;
  root.traverse((node) => {
    if (fallback) return;
    if (node.name.includes(name)) fallback = node;
  });
  return fallback;
}

function topY(object: Object3D): number {
  const box = new Box3().setFromObject(object);
  return box.max.y;
}

export async function buildWorkshopModelSubject(
  ctx: StageContext,
  config: StackConfig,
): Promise<WorkshopSubject> {
  if (!ctx.assets) return buildWorkshopSubject(ctx, config);

  try {
    const hexRoot = await ctx.assets.model('hexagon');
    trackSceneDisposables(ctx, hexRoot);

    const grassSrc = pickNamedPiece(hexRoot, 'hex_grass') ?? hexRoot;
    const forgeSrc =
      pickNamedPiece(hexRoot, 'building_blacksmith_yellow') ??
      pickNamedPiece(hexRoot, 'blacksmith') ??
      hexRoot;

    const tile = grassSrc.clone(true);
    trackSceneDisposables(ctx, tile);
    const forge = forgeSrc.clone(true);
    trackSceneDisposables(ctx, forge);
    forge.position.y = topY(tile);

    const inner = new Group();
    inner.add(tile, forge);
    inner.scale.setScalar(config.workshop.scale);
    inner.position.y = config.workshop.offsetY;

    const group = new Group();
    group.userData.workshopKind = WORKSHOP_MODEL_KIND;
    group.add(inner);

    inner.userData.pickId = 'workshop-forge';

    return {
      group,
      pickTarget: inner,
      pose({ wideShiftX, unit }: WorkshopPoseParams) {
        group.position.set(wideShiftX * unit, 0, 0);
      },
    };
  } catch {
    return buildWorkshopSubject(ctx, config);
  }
}