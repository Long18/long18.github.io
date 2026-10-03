import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { TimelineConfig } from '../timeline-config';
import {
  buildMapSubject,
  type MapPoseParams,
  type MapSubject,
} from './map-subject';

export const TOWN_MAP_KIND = 'asset-town-map';

function viewHalfExtents(camera: PerspectiveCamera, z: number): { halfW: number; halfH: number } {
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const halfH = Math.abs(z) * tan;
  return { halfH, halfW: halfH * camera.aspect };
}

export async function buildTownMapSubject(
  ctx: StageContext,
  config: TimelineConfig,
  showLandmarks: boolean,
): Promise<MapSubject> {
  if (!ctx.assets) return buildMapSubject(ctx, config, showLandmarks);

  let mapTex: Texture;
  try {
    mapTex = ctx.tracker.track(await ctx.assets.texture('town-map'));
  } catch {
    return buildMapSubject(ctx, config, showLandmarks);
  }

  const image = (mapTex as { image?: { width: number; height: number } }).image;
  const mapAspect = image?.width && image.height ? image.width / image.height : 16 / 9;
  const { palette, tracker } = ctx;
  const group = new Group();
  group.userData.mapKind = TOWN_MAP_KIND;

  mapTex.colorSpace = SRGBColorSpace;
  const mapMat = tracker.track(
    new MeshBasicMaterial({
      map: mapTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  mapMat.toneMapped = false;
  const mapMesh = new Mesh(tracker.track(new PlaneGeometry(1, 1)), mapMat);
  mapMesh.renderOrder = -1e8 + 1;
  mapMesh.frustumCulled = false;
  mapMesh.position.z = config.map.z;
  group.add(mapMesh);

  const landmarks: Mesh[] = [];
  const spots: Array<[number, number]> = [
    [0, 0],
    [-0.22, 0.14],
    [0.18, -0.12],
    [0.05, 0.2],
  ];
  for (let i = 0; i < spots.length; i += 1) {
    const mat = tracker.track(
      new MeshBasicMaterial({
        color: palette.ink,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false,
      }),
    );
    const box = new Mesh(tracker.track(new PlaneGeometry(0.08, 0.06)), mat);
    box.position.set(spots[i][0], spots[i][1], 0.01);
    mapMesh.add(box);
    landmarks.push(box);
    box.name = `place-${i}`;
    box.userData.pickId = `place-${i}`;
    box.visible = showLandmarks || i === 0;
  }

  const bump = landmarks.map(() => 0);

  return {
    group,
    landmarkCount: landmarks.length,
    pickables: () => landmarks,
    pokeBump(index) {
      if (index < 0 || index >= landmarks.length) return;
      bump[index] = 1;
    },
    pose({ flight, mapFade, intro, camera }: MapPoseParams) {
      const { halfW, halfH } = viewHalfExtents(camera, config.map.z);
      const cover = Math.max(halfW * 2, halfH * 2 * mapAspect) * config.map.coverPad;
      const zoom = 1 + (config.map.endZoom - 1) * flight;
      mapMesh.scale.set(cover * zoom, (cover / mapAspect) * zoom, 1);
      const fadeIn = Math.min(Math.max(intro, 0), 1);
      mapMat.opacity = mapFade * fadeIn * 0.94;
      landmarks.forEach((box, i) => {
        const lift = bump[i] > 0 ? 0.04 : 0;
        box.position.z = 0.01 + lift;
        if (bump[i] > 0) bump[i] = Math.max(0, bump[i] - 1 / 60 / 0.3);
      });
    },
  };
}