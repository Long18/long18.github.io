import { SRGBColorSpace, TextureLoader, type Texture } from 'three';

import type { StageContext } from '../../stage-context';
import type { ShippedConfig } from '../shipped-config';
import { buildPaneSubject, type PaneSubject } from './pane-subject';

export const SHIPPED_PANE_ART_KIND = 'snapshot-project-covers';

async function loadCover(ctx: StageContext, url: string): Promise<Texture | undefined> {
  try {
    const texture = await new TextureLoader().loadAsync(url);
    if (ctx.tracker.signal.aborted) {
      texture.dispose();
      return undefined;
    }
    texture.colorSpace = SRGBColorSpace;
    return ctx.tracker.track(texture);
  } catch {
    return undefined;
  }
}

/** Panes cycle through the published project covers; a pane without one stays solid. */
export async function buildPaneArtSubject(
  ctx: StageContext,
  config: ShippedConfig,
  paneColors: string[],
  coverUrls: (string | null)[],
): Promise<PaneSubject> {
  const maps = await Promise.all(
    coverUrls.map((url) => (url ? loadCover(ctx, url) : Promise.resolve(undefined))),
  );
  ctx.tracker.signal.throwIfAborted();
  const subject = buildPaneSubject(ctx, config, paneColors, maps);
  if (maps.some(Boolean)) subject.group.userData.shippedPaneKind = SHIPPED_PANE_ART_KIND;
  return subject;
}
