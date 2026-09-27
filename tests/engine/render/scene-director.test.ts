import { describe, expect, it, vi, beforeEach } from 'vitest';
import { DirectionalLight } from 'three';

vi.mock('../../../src/engine/render/materials/scene-environment', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../../src/engine/render/materials/scene-environment')>();
  return {
    ...actual,
    installSceneEnvironment: vi.fn((_, scene: import('three').Scene) => {
      scene.environment = {} as import('three').Texture;
      scene.environmentIntensity = 0.55;
      const keyLight = new DirectionalLight();
      scene.add(keyLight);
      const dispose = vi.fn(() => {
        scene.environment = null;
        scene.remove(keyLight);
      });
      return { keyLight, dispose };
    }),
  };
});
import type { Group } from 'three';

import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { stageGroupId } from '../../../src/engine/core/loading/loading-types';
import { createScroll } from '../../../src/engine/core/scroll/scroll';
import { createTimeline } from '../../../src/engine/core/timeline/timeline';
import type { EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import { createSceneDirector } from '../../../src/engine/render/scene-director';
import { SCENE_DIRECTOR_TIMINGS } from '../../../src/engine/render/scene-director-config';
import type { StageContext } from '../../../src/engine/stages/stage-context';
import {
  resetStageViewCache,
  stageViewFactories,
} from '../../../src/engine/stages/stage-registry';
import type { StageCamera, StageView } from '../../../src/engine/stages/stage-view';
import type { CameraPath } from '../../../src/engine/camera/camera-path';
import { toStageSegment } from '../../../src/engine/stages/stage-segment';
import { STAGES } from '../../../src/content/stages';

function fakeHost() {
  const render = vi.fn();
  return {
    host: {
      renderer: { domElement: { clientWidth: 320, clientHeight: 180 } } as never,
      resize: vi.fn(),
      setTier: vi.fn(),
      render,
      setRenderScale: vi.fn(),
      dispose: vi.fn(),
    },
    render,
  };
}

function fakeSnapshot(
  stageId: string,
  tone: 'dark' | 'light' = 'dark',
  localProgress = 0,
): EngineSnapshot {
  return {
    phase: 'running',
    loadProgress: 100,
    stageId,
    stageIndex: 0,
    totalProgress: 0,
    localProgress,
    gate: null,
    handover: null,
    hint: 'scroll',
    tier: 'high',
    soundOn: false,
    sceneTone: tone,
  };
}

const testCameraPath: CameraPath = [
  { t: 0, position: [0, 0, 10], target: [0, 0, 0] },
  { t: 1, position: [0, 2, 6], target: [0, 1, 0] },
];

const testStageCamera: StageCamera = {
  path: testCameraPath,
  designAspect: 16 / 9,
  designFov: 30,
};

function minimalView(camera?: StageCamera): StageView<StageContext> {
  return {
    camera,
    build: vi.fn(),
    enter: vi.fn(),
    scrub: vi.fn(),
    update: vi.fn(),
    teardown: vi.fn(),
  };
}

function registerView(id: string, capture: (root: Group) => void): void {
  stageViewFactories[id] = () => ({
    build: vi.fn(async (ctx: StageContext) => {
      capture(ctx.root);
    }),
    enter: vi.fn(),
    scrub: vi.fn(),
    update: vi.fn(),
    teardown: vi.fn(),
  });
}

describe('createSceneDirector', () => {
  beforeEach(() => {
    resetStageViewCache();
    for (const key of Object.keys(stageViewFactories)) {
      delete stageViewFactories[key];
    }
  });

  it('installs scene environment on build and disposes it', async () => {
    const { installSceneEnvironment } =
      await import('../../../src/engine/render/materials/scene-environment');
    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: [],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    expect(director.scene.environment).toBeNull();
    await director.build();
    expect(installSceneEnvironment).toHaveBeenCalledTimes(1);
    expect(director.scene.environment).toBeTruthy();
    const installed = vi.mocked(installSceneEnvironment).mock.results[0]?.value as {
      dispose: ReturnType<typeof vi.fn>;
    };
    director.dispose();
    expect(installed.dispose).toHaveBeenCalledTimes(1);
    expect(director.scene.environment).toBeNull();
  });

  it('build awaits views and marks stage loading groups done', async () => {
    const built: string[] = [];

    stageViewFactories.a = () => ({
      build: vi.fn(async () => {
        built.push('a');
      }),
      enter: vi.fn(),
      scrub: vi.fn(),
      update: vi.fn(),
      teardown: vi.fn(),
    });
    stageViewFactories.b = () => ({
      build: vi.fn(async () => {
        built.push('b');
      }),
      enter: vi.fn(),
      scrub: vi.fn(),
      update: vi.fn(),
      teardown: vi.fn(),
    });

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['a', 'b', 'missing'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });

    await director.build();

    expect(built).toEqual(['a', 'b']);
    expect(loading.groupProgress(stageGroupId('a'))).toBe(100);
    expect(loading.groupProgress(stageGroupId('b'))).toBe(100);
    expect(loading.stageReady('a')).toBe(true);
    director.dispose();
  });

  it('only the active root is visible after the swap completes', async () => {
    const roots = new Map<string, Group>();
    registerView('a', (root) => roots.set('a', root));
    registerView('b', (root) => roots.set('b', root));

    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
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

    director.frame(fakeSnapshot('a'), 0);
    director.frame(fakeSnapshot('b'), 0);
    director.frame(fakeSnapshot('b'), SCENE_DIRECTOR_TIMINGS.subjectGrowSec + 0.02);

    expect(roots.get('a')!.visible).toBe(false);
    expect(roots.get('b')!.visible).toBe(true);
    expect(host.render).toHaveBeenCalled();
  });

  it('swap tween reaches shrink timing before grow completes', async () => {
    const roots = new Map<string, Group>();
    registerView('a', (root) => roots.set('a', root));
    registerView('b', (root) => roots.set('b', root));

    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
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

    director.frame(fakeSnapshot('a'), 0);
    director.frame(fakeSnapshot('b'), 0);

    director.frame(
      fakeSnapshot('b'),
      SCENE_DIRECTOR_TIMINGS.subjectShrinkSec * 0.99,
    );
    expect(roots.get('a')!.scale.x).toBeCloseTo(0.01, 1);
    expect(roots.get('b')!.scale.x).toBeLessThan(1);

    director.frame(fakeSnapshot('b'), SCENE_DIRECTOR_TIMINGS.subjectGrowSec);
    expect(roots.get('b')!.scale.x).toBeCloseTo(1, 2);
    expect(host.render).toHaveBeenCalled();
  });

  it('dispose releases trackers from each built view', async () => {
    const release = vi.fn();
    stageViewFactories.a = () => ({
      build: vi.fn(async (ctx: StageContext) => {
        const orig = ctx.tracker.release.bind(ctx.tracker);
        ctx.tracker.release = () => {
          release();
          orig();
        };
      }),
      enter: vi.fn(),
      scrub: vi.fn(),
      update: vi.fn(),
      teardown: vi.fn(),
    });

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['a'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    await director.build();
    director.dispose();
    expect(release).toHaveBeenCalled();
  });

  it('places the camera on the active stage path at t=0 and t=1', async () => {
    stageViewFactories.cam = () => minimalView(testStageCamera);

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['cam'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    await director.build();

    director.frame(fakeSnapshot('cam', 'dark', 0), 0);
    expect(director.camera.position.z).toBeCloseTo(10, 4);

    director.frame(fakeSnapshot('cam', 'dark', 1), 0);
    expect(director.camera.position.z).toBeCloseTo(6, 4);
    expect(director.camera.position.y).toBeCloseTo(2, 4);
    director.dispose();
  });

  it('does not accumulate rig offset when the pointer stays constant', async () => {
    stageViewFactories.rig = () => minimalView(testStageCamera);

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['rig'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    await director.build();
    director.onPointer(0.5, -0.25);

    for (let i = 0; i < 100; i += 1) {
      director.frame(fakeSnapshot('rig', 'dark', 0.3), 1 / 60);
    }

    const { x: firstX, y: firstY, z: firstZ } = director.camera.position;
    for (let i = 0; i < 100; i += 1) {
      director.frame(fakeSnapshot('rig', 'dark', 0.3), 1 / 60);
      expect(director.camera.position.x).toBeCloseTo(firstX, 5);
      expect(director.camera.position.y).toBeCloseTo(firstY, 5);
      expect(director.camera.position.z).toBeCloseTo(firstZ, 5);
    }
    director.dispose();
  });

  it('ignores pointer input when reduced motion is on', async () => {
    stageViewFactories.still = () => minimalView(testStageCamera);

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['still'],
      tier: 'high',
      reducedMotion: true,
      narrow: false,
    });
    await director.build();
    director.frame(fakeSnapshot('still', 'dark', 0), 0);
    const baseline = {
      x: director.camera.position.x,
      y: director.camera.position.y,
      z: director.camera.position.z,
    };
    director.onPointer(1, 1);
    for (let i = 0; i < 120; i += 1) {
      director.frame(fakeSnapshot('still', 'dark', 0), 1 / 60);
    }
    expect(director.camera.position.x).toBeCloseTo(baseline.x, 4);
    expect(director.camera.position.y).toBeCloseTo(baseline.y, 4);
    expect(director.camera.position.z).toBeCloseTo(baseline.z, 4);
    director.dispose();
  });

  it('eases camera framing when the active stage changes', async () => {
    const near: StageCamera = {
      path: [
        { t: 0, position: [0, 0, 8], target: [0, 0, 0] },
        { t: 1, position: [0, 0, 8], target: [0, 0, 0] },
      ],
      designAspect: 16 / 9,
      designFov: 30,
    };
    const far: StageCamera = {
      path: [
        { t: 0, position: [0, 0, 4], target: [0, 0, 0] },
        { t: 1, position: [0, 0, 4], target: [0, 0, 0] },
      ],
      designAspect: 16 / 9,
      designFov: 30,
    };
    stageViewFactories.near = () => minimalView(near);
    stageViewFactories.far = () => minimalView(far);

    const loading = createLoadingState();
    const { host } = fakeHost();
    const director = createSceneDirector({
      host,
      loading,
      stageIds: ['near', 'far'],
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });
    await director.build();

    director.frame(fakeSnapshot('near', 'dark', 0), 0);
    const zNear = director.camera.position.z;
    expect(zNear).toBeCloseTo(8, 3);

    director.frame(fakeSnapshot('far', 'dark', 0), SCENE_DIRECTOR_TIMINGS.framingEaseSec * 0.5);
    const zMid = director.camera.position.z;
    expect(zMid).toBeGreaterThan(4);
    expect(zMid).toBeLessThan(8);

    director.frame(
      fakeSnapshot('far', 'dark', 0),
      SCENE_DIRECTOR_TIMINGS.framingEaseSec + 0.02,
    );
    expect(director.camera.position.z).toBeCloseTo(4, 3);
    director.dispose();
  });

  it('scroll speed reaches the active view update hook', () => {
    const update = vi.fn();
    const view: StageView<unknown> = {
      build: vi.fn(),
      enter: vi.fn(),
      scrub: vi.fn(),
      update,
      teardown: vi.fn(),
    };
    const segment = toStageSegment(STAGES[1], view);
    const timeline = createTimeline([segment], { narrow: false });
    const scroll = createScroll();

    timeline.setPosition(10);
    scroll.scrollBy(120);
    for (let i = 0; i < 30; i += 1) scroll.step(1 / 60);

    timeline.update(1 / 60, scroll.speed);
    expect(update).toHaveBeenCalled();
    const [, speed] = update.mock.calls.at(-1)!;
    expect(speed).toBeGreaterThan(0);
  });
});