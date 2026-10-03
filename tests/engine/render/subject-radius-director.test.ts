import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { FRAME_EASE_S } from '../../../src/engine/camera/framing';
import {
  createDirectorCameraState,
  tickDirectorCamera,
} from '../../../src/engine/render/scene-director-camera';
import { registerDirectorSubjectRadius } from '../../../src/engine/render/scene-director-subject-radius';
import { createSubjectFrameReader } from '../../../src/engine/render/subject-frame-read';

describe('subject radius in director camera', () => {
  it('pulls the camera farther when the measured subject is larger', () => {
    const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
    const state = createDirectorCameraState(false);
    state.viewportWidth = 1280;
    state.viewportHeight = 800;
    state.subjectFrame = createSubjectFrameReader();
    state.subjectFrame.goal = { cx: 640, cy: 400, size: 280 };
    state.subjectFrame.current = { cx: 640, cy: 400, size: 280 };
    state.subjectFrameReady = true;
    state.lastStageId = 'press-start';

    registerDirectorSubjectRadius(state, 'press-start', []);
    tickDirectorCamera(camera, state, 'press-start', 0, FRAME_EASE_S, false);
    const nearZ = camera.position.z;

    registerDirectorSubjectRadius(state, 'press-start', []);
    state.subjectRadii.set('press-start', 2.2);
    tickDirectorCamera(camera, state, 'press-start', 0, FRAME_EASE_S, false);
    const farZ = camera.position.z;

    expect(farZ).toBeGreaterThan(nearZ);
  });

  it('skips view offset on stages that own their camera', () => {
    const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
    const state = createDirectorCameraState(false);
    state.viewportWidth = 1280;
    state.viewportHeight = 800;
    state.subjectFrame = createSubjectFrameReader();
    state.subjectFrame.goal = { cx: 640, cy: 400, size: 280 };
    state.subjectFrame.current = { cx: 640, cy: 400, size: 280 };
    state.subjectFrameReady = true;
    state.lastStageId = 'explore';

    tickDirectorCamera(camera, state, 'explore', 0, FRAME_EASE_S, false);
    expect(camera.view?.enabled).not.toBe(true);
  });
});