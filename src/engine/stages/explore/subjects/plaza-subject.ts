import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, RingGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { ExploreConfig } from '../explore-config';
import { createPlazaColumnMaterial } from './plaza-column-shader';

export type PlazaSubjectPose = {
  ringOpacity: number;
  columnGrow: number;
  ripplePhaseS: number;
};

export type PlazaSubject = {
  group: Group;
  rippleCount: number;
  pose: (params: PlazaSubjectPose) => void;
};

function mapPoint(u: number, v: number, width: number, height: number): { x: number; y: number } {
  return { x: (u - 0.5) * width, y: (0.5 - v) * height };
}

export function buildPlazaSubject(
  ctx: StageContext,
  config: ExploreConfig,
  mapWidth: number,
  mapHeight: number,
): PlazaSubject {
  const { palette, tracker } = ctx;
  const plaza = mapPoint(config.plaza.meetU, config.plaza.meetV, mapWidth, mapHeight);
  const group = new Group();

  const ringGeo = tracker.track(new RingGeometry(0.96, 1, 48));
  const flat = (color: string, opacity: number) =>
    tracker.track(
      new MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthTest: false,
        depthWrite: false,
        side: 2,
      }),
    );

  const ringMat = flat(palette.accentStrong, 0);
  const ring = new Mesh(ringGeo, ringMat);
  ring.position.set(plaza.x, plaza.y, 0.01);
  ring.scale.set(config.plaza.ringHalf, config.plaza.ringHalf * 0.52, 1);
  group.add(ring);

  const column = new Mesh(
    tracker.track(new PlaneGeometry(0.8, 2.8)),
    tracker.track(createPlazaColumnMaterial(palette.accent)),
  );
  column.position.set(plaza.x, plaza.y + 1.4, 0.011);
  group.add(column);

  const ripples: Mesh[] = [];
  for (let i = 0; i < config.ripples.count; i += 1) {
    const mesh = new Mesh(ringGeo, flat(palette.accentStrong, 0));
    mesh.position.set(plaza.x, plaza.y, 0.012);
    mesh.visible = false;
    group.add(mesh);
    ripples.push(mesh);
  }

  const { periodS, lifeS, growth, maxOpacity, everyS } = config.ripples;
  const columnMat = column.material as ReturnType<typeof createPlazaColumnMaterial>;

  return {
    group,
    rippleCount: config.ripples.count,
    pose({ ringOpacity, columnGrow, ripplePhaseS }) {
      (ring.material as MeshBasicMaterial).opacity = ringOpacity;
      columnMat.uniforms.uOpacity.value = ringOpacity;
      columnMat.uniforms.uGrow.value = columnGrow * 1.15;

      ripples.forEach((mesh, index) => {
        const phase = ripplePhaseS - index * everyS;
        const age = phase < 0 ? -1 : phase % periodS;
        const visible = age >= 0 && age < lifeS;
        mesh.visible = visible;
        if (!visible) return;
        const f = age / lifeS;
        const eased = 1 - (1 - f) ** 4;
        const s = 1 + (growth - 1) * eased;
        mesh.scale.set(config.plaza.ringHalf * s, config.plaza.ringHalf * 0.52 * s, 1);
        (mesh.material as MeshBasicMaterial).opacity = (1 - eased) * maxOpacity;
      });
    },
  };
}