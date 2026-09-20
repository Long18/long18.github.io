import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';

export type BackdropLayerPose = {
  parallaxX: number;
  parallaxY: number;
  scrollLift: number;
  breathY: number;
};

export type BackdropSubject = {
  group: Group;
  pose: (params: BackdropLayerPose) => void;
};

export function buildBackdropSubject(ctx: StageContext): BackdropSubject {
  const { palette, tracker } = ctx;

  const layers: Array<{ mesh: Mesh; depth: number; parallax: number }> = [];
  const specs = [
    { color: palette.paperSunk, z: -6, parallax: 0.012, scale: 14 },
    { color: palette.accentSoft, z: -4.5, parallax: 0.028, scale: 12 },
    { color: palette.accent, z: -3.2, parallax: 0.05, scale: 10 },
    { color: palette.paper, z: -2, parallax: 0.07, scale: 8 },
  ];

  const group = new Group();
  for (const spec of specs) {
    const mat = tracker.track(
      new MeshStandardMaterial({ color: spec.color, roughness: 1 }),
    );
    const mesh = new Mesh(tracker.track(new PlaneGeometry(spec.scale, spec.scale * 0.55)), mat);
    mesh.position.z = spec.z;
    layers.push({ mesh, depth: spec.z, parallax: spec.parallax });
    group.add(mesh);
  }

  return {
    group,
    pose({ parallaxX, parallaxY, scrollLift, breathY }) {
      for (const layer of layers) {
        layer.mesh.position.x = parallaxX * layer.parallax * 4;
        layer.mesh.position.y =
          -1.2 + scrollLift * 0.4 + breathY * layer.parallax * 2;
        layer.mesh.position.y += parallaxY * layer.parallax * 3;
      }
    },
  };
}