import { describe, expect, it } from 'vitest';
import { Box3, BoxGeometry, Group, Mesh, PerspectiveCamera, Sphere, Vector3 } from 'three';

import { applyCamera } from '../../../../src/engine/camera/apply-camera';
import { DEFAULT_CAP_FOV } from '../../../../src/engine/camera/camera-config';
import { fovFor } from '../../../../src/engine/camera/framing';
import type { SubjectFrame } from '../../../../src/engine/camera/framing';
import { tickSubjectFrame } from '../../../../src/engine/render/scene-director-subject-frame';
import { createSubjectFrameReader } from '../../../../src/engine/render/subject-frame-read';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createStackView } from '../../../../src/engine/stages/stack';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { STACK_TUNNEL_BACKDROP_DEPTH } from '../../../../src/engine/stages/stack/stack-tunnel-backdrop-layout';
import { stackSubjectSlotFrame } from '../../../helpers/stack-subject-slot-frame';
import type { StageAssets, StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

const palette: StagePalette = {
  ink: '#0a0a12',
  inkRaised: '#14141f',
  paper: '#f4efe6',
  paperSunk: '#cfc5b6',
  accentSoft: '#f0d56a',
  accent: '#e8c547',
  accentStrong: '#d4a832',
  signal: '#7eb8ff',
};

function fakeAssets(): StageAssets {
  return {
    model: async () => {
      const root = new Group();
      const grass = new Mesh(new BoxGeometry(0.22, 0.04, 0.22));
      grass.name = 'hex_grass';
      root.add(grass);
      return root;
    },
    texture: async () => {
      throw new Error('no texture');
    },
  };
}

function subjectFrameReader(frame: SubjectFrame) {
  const reader = createSubjectFrameReader();
  Object.assign(reader.goal, frame);
  Object.assign(reader.current, frame);
  return reader;
}

function applyDirectorStack(camera: PerspectiveCamera, width: number, height: number, radius: number) {
  const stageCam = getStackConfig('high').camera;
  const fov = fovFor({
    designAspect: stageCam.designAspect,
    designFov: stageCam.designFov,
    aspect: width / height,
    capFov: DEFAULT_CAP_FOV,
  });
  applyCamera(camera, {
    path: stageCam.path,
    t: 0,
    rigOffset: { x: 0, y: 0 },
    influence: 1,
    zoom: 0,
    fov,
  });
  const frame = stackSubjectSlotFrame(width, height);
  tickSubjectFrame(
    camera,
    subjectFrameReader(frame),
    {
      viewportWidth: width,
      viewportHeight: height,
      dt: 0,
      reducedMotion: true,
      target: [0, 0, 0],
      subjectRadius: radius,
    },
  );
}

describe('stack tunnel backdrop depth', () => {
  it('places the painting behind the workshop along the camera view', async () => {
    const width = 1280;
    const height = 800;
    const root = new Group();
    const camera = new PerspectiveCamera(30, width / height, 0.1, 500);
    const tracker = createDisposalTracker();
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 5 },
      assets: fakeAssets(),
    };

    const view = createStackView();
    await view.build(ctx, tracker.signal);
    view.enter();
    view.scrub(0);

    const content = (view.subject?.() as Group[])[0]!;
    const box = new Box3().setFromObject(content);
    const islandCentre = box.getCenter(new Vector3());
    const subjectRadius = box.getBoundingSphere(new Sphere()).radius;

    applyDirectorStack(camera, width, height, Math.max(subjectRadius, 0.25));
    view.scrub(0);
    root.updateMatrixWorld(true);

    const camPos = camera.position.clone();
    const toIsland = islandCentre.clone().sub(camPos).length();
    const originZ = camPos.length();
    const backdropAlongView = originZ + STACK_TUNNEL_BACKDROP_DEPTH;

    expect(toIsland).toBeLessThan(backdropAlongView);
    expect(backdropAlongView - toIsland).toBeGreaterThan(STACK_TUNNEL_BACKDROP_DEPTH * 0.5);

    view.teardown();
    tracker.release();
  });
});