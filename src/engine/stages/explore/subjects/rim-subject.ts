import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { ExploreConfig } from '../explore-config';

export type RimSubjectPose = {
  inset: number;
};

export type RimSubject = {
  group: Group;
  pose: (params: RimSubjectPose) => void;
};

export function buildRimSubject(ctx: StageContext, config: ExploreConfig): RimSubject {
  const { palette, tracker } = ctx;
  const group = new Group();
  const mat = tracker.track(
    new MeshBasicMaterial({
      color: palette.paper,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      depthWrite: false,
    }),
  );

  const edges: Array<{ mesh: Mesh; axis: 'x' | 'y'; sign: number }> = [];
  const makeStrip = (axis: 'x' | 'y', sign: number): Mesh => {
    const mesh = new Mesh(tracker.track(new PlaneGeometry(1, 1)), mat);
    mesh.renderOrder = 20;
    edges.push({ mesh, axis, sign });
    group.add(mesh);
    return mesh;
  };

  makeStrip('x', 1);
  makeStrip('x', -1);
  makeStrip('y', 1);
  makeStrip('y', -1);

  const span = config.map.height * config.map.aspect * 0.55;

  return {
    group,
    pose({ inset }) {
      const thickness = inset * config.rim.maxInsetShare * span + 0.02;
      for (const edge of edges) {
        if (edge.axis === 'x') {
          edge.mesh.scale.set(span, thickness, 1);
          edge.mesh.position.set(0, edge.sign * (config.map.height * 0.5 - thickness * 0.5), 0.03);
        } else {
          edge.mesh.scale.set(thickness, config.map.height * 0.52, 1);
          edge.mesh.position.set(edge.sign * (span * 0.5 - thickness * 0.5), 0, 0.03);
        }
      }
    },
  };
}