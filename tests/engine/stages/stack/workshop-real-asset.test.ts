/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, beforeEach } from 'vitest';
import { Box3, Group, PerspectiveCamera, Sphere, Vector3 } from 'three';

import { loadModel, resetModelLoaderCacheForTests } from '../../../../src/engine/assets/model-loader';
import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import { applyCamera } from '../../../../src/engine/camera/apply-camera';
import { DEFAULT_CAP_FOV } from '../../../../src/engine/camera/camera-config';
import { fovFor } from '../../../../src/engine/camera/framing';
import type { SubjectFrame } from '../../../../src/engine/camera/framing';
import { tickSubjectFrame } from '../../../../src/engine/render/scene-director-subject-frame';
import { createSubjectFrameReader } from '../../../../src/engine/render/subject-frame-read';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { buildWorkshopModelSubject } from '../../../../src/engine/stages/stack/subjects/workshop-model-subject';
import { WORKSHOP_MODEL_KIND } from '../../../../src/engine/stages/stack/subjects/workshop-model-subject';
import { stackSubjectSlotFrame } from '../../../helpers/stack-subject-slot-frame';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

function subjectFrameReader(frame: SubjectFrame) {
  const reader = createSubjectFrameReader();
  Object.assign(reader.goal, frame);
  Object.assign(reader.current, frame);
  return reader;
}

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

describe('stack workshop real kaykit asset', () => {
  beforeEach(() => {
    resetModelLoaderCacheForTests();
  });

  it('fits and projects in the Port slot at 1280×800', async () => {
    if (typeof globalThis.self === 'undefined') {
      Object.defineProperty(globalThis, 'self', { value: globalThis });
    }
    const loading = createLoadingState();
    const file = readFileSync(join(process.cwd(), 'public/models/kaykit-hexagon.glb'));
    const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
    const hexRoot = await loadModel(
      'hexagon',
      { loading, group: 'critical' },
      { loadBuffer: async () => buffer },
    );

    const width = 1280;
    const height = 800;
    const camera = new PerspectiveCamera(30, width / height, 0.1, 500);
    const tracker = createDisposalTracker();
    const ctx: StageContext = {
      root: new Group(),
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 5 },
      assets: {
        model: async () => hexRoot,
        texture: async () => {
          throw new Error('texture');
        },
      },
    };

    const subject = await buildWorkshopModelSubject(ctx, getStackConfig('high'));
    expect(subject.group.userData.workshopKind).toBe(WORKSHOP_MODEL_KIND);

    const box = new Box3().setFromObject(subject.group);
    const radius = box.getBoundingSphere(new Sphere()).radius;
    expect(radius).toBeGreaterThan(0.05);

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
        subjectRadius: stageCam.subjectRadius ?? 1,
      },
    );

    subject.group.position.set(0.32 * 1, 0, 0);
    subject.group.updateMatrixWorld(true);
    const centre = box.setFromObject(subject.group).getCenter(new Vector3());
    centre.project(camera);
    expect(centre.x).toBeGreaterThan(0.2);
    expect(centre.x).toBeLessThan(0.8);
    tracker.release();
  });
});