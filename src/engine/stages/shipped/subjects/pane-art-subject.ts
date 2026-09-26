import type { Texture } from 'three';

import type { AssetTextureId } from '../../../assets/asset-urls';
import type { StageContext } from '../../stage-context';
import type { ShippedConfig } from '../shipped-config';
import { buildPaneSubject, type PaneSubject } from './pane-subject';

export const SHIPPED_PANE_ART_KIND = 'asset-s2-panes';

const FEATURED_PANE_TEXTURES: AssetTextureId[] = [
  's2-pane-heroic-defense',
  's2-pane-ice-breaking-battle',
  's2-pane-melody-connect',
];

export async function buildPaneArtSubject(
  ctx: StageContext,
  config: ShippedConfig,
  paneColors: string[],
): Promise<PaneSubject> {
  if (!ctx.assets) return buildPaneSubject(ctx, config, paneColors);

  const maps: Texture[] = [];
  try {
    for (const id of FEATURED_PANE_TEXTURES) {
      maps.push(ctx.tracker.track(await ctx.assets.texture(id)));
    }
  } catch {
    return buildPaneSubject(ctx, config, paneColors);
  }

  const subject = buildPaneSubject(ctx, config, paneColors, maps);
  subject.group.userData.shippedPaneKind = SHIPPED_PANE_ART_KIND;
  return subject;
}