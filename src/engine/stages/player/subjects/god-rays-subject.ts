import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type GodRaysPoseParams = {
  rays: number;
};

export type GodRaysSubject = {
  group: Group;
  pose: (params: GodRaysPoseParams) => void;
};

export function buildGodRaysSubject(ctx: StageContext, config: PlayerConfig): GodRaysSubject {
  const { palette, tracker } = ctx;
  const group = new Group();
  for (let i = 0; i < 5; i += 1) {
    const mat = tracker.track(
      new MeshBasicMaterial({
        color: palette.accentStrong,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const plane = new Mesh(tracker.track(new PlaneGeometry(0.25, 2.2)), mat);
    plane.position.set(-0.4 + i * 0.2, -1.2, -0.5);
    plane.rotation.z = -0.15 + i * 0.08;
    group.add(plane);
  }

  return {
    group,
    pose({ rays }) {
      const opacity = config.godRays.maxOpacity * rays;
      for (const child of group.children) {
        const mesh = child as Mesh;
        const material = mesh.material as MeshBasicMaterial;
        material.opacity = opacity;
      }
    },
  };
}