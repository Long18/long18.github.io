import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { FRAME_EASE_S } from '../../../src/engine/camera/framing';
import {
  createDirectorCameraState,
  tickDirectorCamera,
} from '../../../src/engine/render/scene-director-camera';
import { createSubjectFrameReader } from '../../../src/engine/render/subject-frame-read';

describe('subject frame in director camera', () => {
  it('eases the frame over frames after the goal changes', () => {
    const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
    const state = createDirectorCameraState(false);
    state.viewportWidth = 1280;
    state.viewportHeight = 800;
    state.subjectFrame = createSubjectFrameReader();
    state.subjectFrame.goal = { cx: 800, cy: 400, size: 260 };
    state.subjectFrame.current = { cx: 200, cy: 200, size: 80 };
    state.subjectFrameReady = true;
    state.lastStageId = 'stack';

    tickDirectorCamera(camera, state, 'stack', 0, FRAME_EASE_S * 0.5, false);
    const midSize = state.subjectFrame.current.size;
    expect(midSize).toBeGreaterThan(80);
    expect(midSize).toBeLessThan(260);

    tickDirectorCamera(camera, state, 'stack', 0, FRAME_EASE_S * 4, false);
    expect(state.subjectFrame.current.size).toBeGreaterThan(255);
    expect(state.subjectFrame.current.size).toBeLessThanOrEqual(260);
    expect(camera.view?.enabled).toBe(true);
  });
});