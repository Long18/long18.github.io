import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Scene } from 'three';

import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import { neutralGradeLook } from '../../../src/engine/render/grade-config';
import { gradeAndZoomForFrame } from '../../../src/engine/render/scene-director-frame';
import { createSceneDirector } from '../../../src/engine/render/scene-director';
import { mountStageFrontScenes } from '../../../src/engine/render/scene-director-wire';
import {
  resetStageViewCache,
  stageViewFactories,
} from '../../../src/engine/stages/stage-registry';
import type { StageContext } from '../../../src/engine/stages/stage-context';
import type { StageView } from '../../../src/engine/stages/stage-view';
import { readPalette } from '../../../src/engine/render/read-palette';

vi.mock('../../../src/engine/render/materials/scene-environment', () => ({
  installSceneEnvironment: vi.fn((_, scene: Scene) => {
    scene.environment = {} as never;
    return { dispose: vi.fn() };
  }),
}));

function fakeHost(withComposer = false) {
  return {
    host: {
      renderer: {
        domElement: { clientWidth: 320, clientHeight: 180 },
        ...(withComposer ? { getPixelRatio: () => 1 } : {}),
      } as never,
      resize: vi.fn(),
      setTier: vi.fn(),
      render: vi.fn(),
      setRenderScale: vi.fn(),
      dispose: vi.fn(),
    },
  };
}

function runningSnapshot(stageId: string): EngineSnapshot {
  return {
    phase: 'running',
    loadProgress: 100,
    stageId,
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: null,
    tier: 'high',
    soundOn: false,
    sceneTone: 'dark',
  };
}

describe('scene director wiring', () => {
  beforeEach(() => {
    resetStageViewCache();
    for (const key of Object.keys(stageViewFactories)) {
      delete stageViewFactories[key];
    }
  });

  it('forwards pointer to the active stage view only', async () => {
    const pointerA = vi.fn();
    const pointerB = vi.fn();
    stageViewFactories.a = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        pointer: pointerA,
      }) as StageView<StageContext>;
    stageViewFactories.b = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        pointer: pointerB,
      }) as StageView<StageContext>;

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['a', 'b'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    await director.build();
    director.frame(runningSnapshot('a'), 0);
    director.onPointer(0.2, -0.3);
    expect(pointerA).toHaveBeenCalledWith(0.2, -0.3);
    expect(pointerB).not.toHaveBeenCalled();

    director.frame(runningSnapshot('b'), 0);
    director.onPointer(-0.1, 0.5);
    expect(pointerB).toHaveBeenCalledWith(-0.1, 0.5);
    expect(pointerA).toHaveBeenCalledTimes(1);
    director.dispose();
  });

  it('calls mountFront once per view after build', () => {
    const mountA = vi.fn();
    const mountB = vi.fn();
    stageViewFactories.a = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        mountFront: mountA,
      }) as StageView<StageContext>;
    stageViewFactories.b = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        mountFront: mountB,
      }) as StageView<StageContext>;

    const front = new Scene();
    mountStageFrontScenes(front, ['a', 'b']);
    expect(mountA).toHaveBeenCalledTimes(1);
    expect(mountB).toHaveBeenCalledTimes(1);
    expect(mountA.mock.calls[0]?.[0]).toBe(front);
  });

  it('lights the front scene with the main scene environment', () => {
    const main = new Scene();
    const env = { isTexture: true } as unknown as Scene['environment'];
    main.environment = env;
    main.environmentIntensity = 0.8;
    const front = new Scene();
    mountStageFrontScenes(front, [], undefined, main);
    expect(front.environment).toBe(env);
    expect(front.environmentIntensity).toBe(0.8);
  });

  it('feeds GradeLook to the grade target and keeps numeric look on the hold path', () => {
    const look = { ...neutralGradeLook(), exposure: 0.62, contrast: 1.4 };
    stageViewFactories.grade = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        get look() {
          return look;
        },
      }) as StageView<StageContext>;
    stageViewFactories.num = () =>
      ({
        build: vi.fn(),
        enter: vi.fn(),
        scrub: vi.fn(),
        update: vi.fn(),
        teardown: vi.fn(),
        get look() {
          return 0.6;
        },
      }) as StageView<StageContext>;

    const palette = readPalette();
    const graded = gradeAndZoomForFrame(runningSnapshot('grade'), palette);
    expect(graded.grade.exposure).toBeCloseTo(0.62, 5);
    expect(graded.grade.contrast).toBeCloseTo(1.4, 5);

    const held = gradeAndZoomForFrame(
      {
        ...runningSnapshot('num'),
        gate: {
          shown: true,
          holdProgress: 0.5,
          strokeProgress: 1,
          strokeDrawing: false,
          strokeNearComplete: true,
          strokeSpeed: 0,
          strokeAccepted: true,
          holding: true,
          cover: 'shatter',
        },
      },
      palette,
    );
    expect(held.grade.exposure).toBeLessThan(1);
    expect(held.grade.ripple).toBeGreaterThan(0.4);
  });
});