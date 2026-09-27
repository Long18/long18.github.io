import { describe, expect, it, vi, beforeEach } from 'vitest';

import type { EngineIntent, EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import {
  buildAndWireSceneDirector,
  createSceneRuntime,
  prepareSceneRuntimeContent,
  renderSceneFrame,
  rebuildSceneDirector,
} from '../../../src/engine/render/attach-scene-runtime';
import type { SceneDirector } from '../../../src/engine/render/scene-director';
import * as stageRegistry from '../../../src/engine/stages/stage-registry';
import type { StageContext } from '../../../src/engine/stages/stage-context';
import type { StageView } from '../../../src/engine/stages/stage-view';

vi.mock('../../../src/engine/render/attach-subject-touch', () => ({
  attachSubjectTouch: vi.fn(() => vi.fn()),
}));

function fakeSnapshot(
  overrides: Partial<EngineSnapshot> = {},
): EngineSnapshot {
  return {
    phase: 'running',
    loadProgress: 100,
    stageId: 'press-start',
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: 'scroll',
    tier: 'high',
    soundOn: false,
    sceneTone: 'dark',
    ...overrides,
  };
}

function fakeHost(tierSpy = vi.fn()) {
  return {
    renderer: { domElement: { tabIndex: -1 } as HTMLElement } as never,
    resize: vi.fn(),
    setTier: tierSpy,
    render: vi.fn(),
    setRenderScale: vi.fn(),
    dispose: vi.fn(),
  };
}

function fakeDirector(buildImpl?: () => Promise<void>): SceneDirector {
  return {
    scene: {} as never,
    camera: {} as never,
    build: vi.fn(buildImpl ?? (async () => {})),
    frame: vi.fn(),
    onPointer: vi.fn(),
    bindPointer: vi.fn(),
    resizePasses: vi.fn(),
    dispose: vi.fn(),
  };
}

describe('attach-scene-runtime', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    stageRegistry.resetStageViewCache();
  });

  it('renderSceneFrame follows tier, place scroll, and touch slot after rebuild', async () => {
    const setTier = vi.fn();
    const host = fakeHost(setTier);
    const loading = createLoadingState();
    const dispatch = vi.fn<(intent: EngineIntent) => void>();
    const built = fakeDirector();

    vi.spyOn(
      await import('../../../src/engine/render/scene-director'),
      'createSceneDirector',
    ).mockReturnValue(built);

    const consumePlaceScroll = vi
      .fn<() => number | null>()
      .mockReturnValueOnce(2)
      .mockReturnValue(null);
    const timelineView = {
      build: vi.fn(async () => {}),
      scrub: vi.fn(),
      consumePlaceScroll,
    } as unknown as StageView<StageContext>;

    vi.spyOn(stageRegistry, 'viewFor').mockImplementation((id) =>
      id === 'timeline' ? timelineView : undefined,
    );
    vi.spyOn(stageRegistry, 'bindStageSnapshot').mockImplementation(() => {});

    const director = await rebuildSceneDirector({
      host,
      loading,
      tier: 'high',
      reducedMotion: false,
      narrow: false,
      dispatch,
      disposeCurrent: vi.fn(),
    });

    expect(director).not.toBeNull();
    expect(built.bindPointer).toHaveBeenCalledWith(
      (host.renderer as { domElement: HTMLElement }).domElement,
    );

    const { attachSubjectTouch } = await import(
      '../../../src/engine/render/attach-subject-touch'
    );
    expect(attachSubjectTouch).toHaveBeenCalled();

    renderSceneFrame(director!, fakeSnapshot({ tier: 'medium', stageId: 'timeline' }), 1);

    expect(setTier).toHaveBeenCalledWith('medium');
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'scrollToLocal', stageId: 'timeline' }),
    );
  });

  it('rebuildSceneDirector disposes fresh director when isAlive is false after build', async () => {
    const host = fakeHost();
    const loading = createLoadingState();
    let resolveBuild!: () => void;
    const buildGate = new Promise<void>((resolve) => {
      resolveBuild = resolve;
    });
    const built = fakeDirector(async () => {
      await buildGate;
    });

    vi.spyOn(
      await import('../../../src/engine/render/scene-director'),
      'createSceneDirector',
    ).mockReturnValue(built);

    vi.spyOn(stageRegistry, 'bindStageSnapshot').mockImplementation(() => {});

    const pending = rebuildSceneDirector({
      host,
      loading,
      tier: 'high',
      reducedMotion: false,
      narrow: false,
      isAlive: () => false,
      disposeCurrent: vi.fn(),
    });
    resolveBuild();
    const director = await pending;

    expect(director).toBeNull();
    expect(built.dispose).toHaveBeenCalled();
  });

  it('aborted createSceneRuntime disposes director and passes frozen stageViews', async () => {
    const capturedMaps: Array<ReadonlyMap<string, StageView<StageContext>> | undefined> =
      [];
    vi.spyOn(stageRegistry, 'viewFor').mockImplementation(
      () =>
        ({
          build: vi.fn(async () => {}),
          scrub: vi.fn(),
        }) as unknown as StageView<StageContext>,
    );
    vi.spyOn(stageRegistry, 'bindStageSnapshot').mockImplementation(() => {
      stageRegistry.resetStageViewCache();
    });

    let releaseBuild!: () => void;
    const buildGate = new Promise<void>((resolve) => {
      releaseBuild = resolve;
    });
    const built = fakeDirector(async () => {
      await buildGate;
    });
    vi.spyOn(
      await import('../../../src/engine/render/scene-director'),
      'createSceneDirector',
    ).mockImplementation((opts) => {
      capturedMaps.push(opts.stageViews);
      return built;
    });

    const host = fakeHost();
    const loading = createLoadingState();
    const controller = new AbortController();

    const pending = createSceneRuntime({
      host,
      loading,
      tier: 'high',
      reducedMotion: false,
      narrow: false,
      signal: controller.signal,
    });
    await Promise.resolve();
    controller.abort();
    releaseBuild();
    await expect(pending).rejects.toThrow();
    expect(built.dispose).toHaveBeenCalled();

    stageRegistry.resetStageViewCache();
    await createSceneRuntime({
      host,
      loading,
      tier: 'high',
      reducedMotion: false,
      narrow: false,
    });

    expect(capturedMaps).toHaveLength(2);
    const frozen = capturedMaps[0]!.get('press-start');
    const later = capturedMaps[1]!.get('press-start');
    expect(frozen).toBeDefined();
    expect(later).toBeDefined();
    expect(frozen).not.toBe(later);
  });

  it('prepareSceneRuntimeContent resolves all views before any await', () => {
    const order: string[] = [];
    vi.spyOn(stageRegistry, 'bindStageSnapshot').mockImplementation(() => {
      order.push('bind');
    });
    vi.spyOn(stageRegistry, 'viewFor').mockImplementation((id) => {
      order.push(`view:${id}`);
      return { build: vi.fn(), scrub: vi.fn() } as unknown as StageView<StageContext>;
    });

    prepareSceneRuntimeContent();
    const firstAwait = order.indexOf('bind');
    expect(firstAwait).toBe(0);
    expect(order.every((e) => e.startsWith('view:') || e === 'bind')).toBe(true);
  });

  it('buildAndWireSceneDirector disposes on rejected build', async () => {
    const built = fakeDirector(async () => {
      throw new Error('gpu-fail');
    });
    vi.spyOn(
      await import('../../../src/engine/render/scene-director'),
      'createSceneDirector',
    ).mockReturnValue(built);
    const { stageViews, timelineEntryCount } = prepareSceneRuntimeContent();

    await expect(
      buildAndWireSceneDirector(
        {
          host: fakeHost(),
          loading: createLoadingState(),
          tier: 'high',
          reducedMotion: false,
          narrow: false,
        },
        stageViews,
        timelineEntryCount,
      ),
    ).rejects.toThrow('gpu-fail');

    expect(built.dispose).toHaveBeenCalled();
  });
});