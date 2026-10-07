import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { ExploreConfig } from '../explore-config';
import { buildMapSubject, type MapSubject, type MapSubjectPose } from './map-subject';

export const TOWN_MAP_KIND = 'asset-town-map';

export async function buildTownMapSubject(
  ctx: StageContext,
  config: ExploreConfig,
): Promise<MapSubject> {
  if (!ctx.assets) return buildMapSubject(ctx, config);

  let mapTex: Texture;
  try {
    mapTex = ctx.tracker.track(await ctx.assets.texture('town-map'));
  } catch {
    return buildMapSubject(ctx, config);
  }

  const image = (mapTex as { image?: { width: number; height: number } }).image;
  mapTex.colorSpace = SRGBColorSpace;
  mapTex.anisotropy = Math.min(4, ctx.tier === 'low' ? 2 : 4);
  const aspect = image?.width && image.height ? image.width / image.height : config.map.aspect;
  const height = config.map.height;
  const width = height * aspect;
  const group = new Group();
  group.userData.mapKind = TOWN_MAP_KIND;
  const content = new Group();
  group.add(content);

  const baseMat = ctx.tracker.track(
    new MeshBasicMaterial({ map: mapTex, side: 2 }),
  );
  baseMat.toneMapped = false;
  const base = new Mesh(ctx.tracker.track(new PlaneGeometry(width, height)), baseMat);
  content.add(base);

  return {
    group,
    content,
    width,
    height,
    pose({ framingScale }: MapSubjectPose) {
      content.scale.setScalar(framingScale);
    },
  };
}