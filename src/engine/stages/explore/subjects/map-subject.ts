import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { ExploreConfig } from '../explore-config';

export type MapSubjectPose = {
  framingScale: number;
};

export type MapSubject = {
  group: Group;
  /** Map artwork, markers and plaza share this group’s scale during entry framing. */
  content: Group;
  width: number;
  height: number;
  pose: (params: MapSubjectPose) => void;
};

type DistrictSpec = { color: string; u: number; v: number; w: number; h: number };

function mapPoint(
  u: number,
  v: number,
  width: number,
  height: number,
): { x: number; y: number } {
  return { x: (u - 0.5) * width, y: (0.5 - v) * height };
}

export function buildMapSubject(ctx: StageContext, config: ExploreConfig): MapSubject {
  const { palette, tracker } = ctx;
  const height = config.map.height;
  const width = height * config.map.aspect;
  const group = new Group();
  const content = new Group();
  group.add(content);

  const baseMat = tracker.track(
    new MeshBasicMaterial({ color: palette.paperSunk, side: 2 }),
  );
  const base = new Mesh(tracker.track(new PlaneGeometry(width, height)), baseMat);
  content.add(base);

  const districts: DistrictSpec[] = [
    { color: palette.accentSoft, u: 0.585, v: 0.24, w: 0.33, h: 0.35 },
    { color: palette.accent, u: 0.3, v: 0.28, w: 0.22, h: 0.22 },
    { color: palette.paper, u: 0.36, v: 0.65, w: 0.2, h: 0.22 },
    { color: palette.inkRaised, u: 0.5, v: 0.47, w: 0.08, h: 0.14 },
  ];

  for (const district of districts) {
    const mat = tracker.track(new MeshBasicMaterial({ color: district.color, side: 2 }));
    const dw = district.w * width;
    const dh = district.h * height;
    const mesh = new Mesh(tracker.track(new PlaneGeometry(dw, dh)), mat);
    const p = mapPoint(district.u, district.v, width, height);
    mesh.position.set(p.x, p.y, 0.001);
    content.add(mesh);
  }

  return {
    group,
    content,
    width,
    height,
    pose({ framingScale }) {
      content.scale.setScalar(framingScale);
    },
  };
}