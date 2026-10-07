import * as THREE from 'three';

import type { EngineSnapshot } from '../core/engine/snapshot';
import type { LoadingState } from '../core/loading/loading-state';
import { stageGroupId } from '../core/loading/loading-types';
import type { QualityTier } from '../core/quality/quality-manager';
import { createDisposalTracker } from '../stages/disposal-tracker';
import type { StageContext } from '../stages/stage-context';
import { viewFor } from '../stages/stage-registry';
import type { StageView } from '../stages/stage-view';
import { attachPointer } from '../input/attach-pointer';
import { installSceneEnvironment, type SceneEnvironment } from './materials/scene-environment';
import { readPalette } from './read-palette';
import { createBackdropCrossfade } from './scene-director-backdrop';
import {
  createDirectorCameraState,
  resizeDirectorCameraViewport,
} from './scene-director-camera';
import { registerAllDirectorSubjectRadii } from './scene-director-subject-radius';
import { type StageHoldState } from './scene-director-frame';
import { createPassChain, type PassChain } from './passes/pass-chain';
import { tickSceneDirectorFrame } from './scene-director-render';
import type { SwapTween } from './scene-director-swap';
import type { RendererHost } from './renderer-host';
import { createStageAssetBinder } from './stage-assets';
import {
  forwardStagePointer,
  mountStageFrontScenes,
} from './scene-director-wire';
export type SceneDirectorOptions = {
  host: RendererHost;
  loading: LoadingState;
  stageIds: readonly string[];
  tier: QualityTier;
  reducedMotion: boolean;
  narrow: boolean;
  stageViews?: ReadonlyMap<string, StageView<StageContext>>;
};
export type SceneDirector = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  build: () => Promise<void>;
  frame: (snapshot: EngineSnapshot, dt: number, onFrameKept?: () => void) => void;
  onPointer: (x: number, y: number) => void;
  bindPointer: (target: HTMLElement) => void;
  resizePasses: () => void;
  dispose: () => void;
};
type StageSlot = {
  id: string;
  root: THREE.Group;
  tracker: ReturnType<typeof createDisposalTracker>;
};
export function createSceneDirector(options: SceneDirectorOptions): SceneDirector {
  const { host, loading, stageIds, tier, reducedMotion, narrow, stageViews } = options;

  const scene = new THREE.Scene();
  let sceneEnvironment: SceneEnvironment | null = null;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const cameraState = createDirectorCameraState(reducedMotion);

  const palette = readPalette(), stageAssets = createStageAssetBinder(host.renderer);
  const slots = new Map<string, StageSlot>();
  const roots = new Map<string, THREE.Group>();

  let activeStageId: string | null = null;
  let swap: SwapTween | null = null;
  let passChain: PassChain | null = null;
  let gradeTime = 0;
  const holdState: StageHoldState = { lastHold: 0 };
  let pointerNdc: [number, number] = [0, 0];
  const backdrop = createBackdropCrossfade();
  const syncBackdrop = (tone: EngineSnapshot['sceneTone'], dt: number): void => {
    backdrop.sync(scene, tone, palette, dt, reducedMotion);
  };

  const build = async (): Promise<void> => {
    if (!sceneEnvironment) {
      sceneEnvironment = installSceneEnvironment(host.renderer, scene, tier);
    }
    for (const id of stageIds) {
      const view = stageViews?.get(id) ?? viewFor(id);
      if (!view) continue;
      const root = new THREE.Group();
      root.userData.stageId = id;
      root.visible = false;
      root.scale.setScalar(0);
      scene.add(root);
      roots.set(id, root);

      const tracker = createDisposalTracker();
      const subjectFrameDistance = { value: 5 };
      cameraState.subjectFrameDistanceByStage.set(id, subjectFrameDistance);
      const ctx = {
        root,
        camera,
        tier,
        reducedMotion,
        narrow,
        palette,
        tracker,
        subjectFrameDistance,
        assets: stageAssets(id, loading, tracker.signal),
      };

      const loadId = `stage-view:${id}`;
      loading.register(loadId, { group: stageGroupId(id) });
      loading.progress(loadId, 0);

      await view.build(ctx, tracker.signal);
      loading.done(loadId);

      slots.set(id, { id, root, tracker });
    }
    if (typeof host.renderer.getPixelRatio === 'function') {
      passChain = createPassChain(host.renderer, scene);
      const { clientWidth: w, clientHeight: h } = host.renderer.domElement;
      if (w > 0 && h > 0) {
        resizeDirectorCameraViewport(cameraState, w, h);
        passChain.resize(w, h);
      }
      mountStageFrontScenes(passChain.frontScene, stageIds, stageViews, scene);
      registerAllDirectorSubjectRadii(cameraState, stageIds, roots, passChain.frontScene, stageViews);
    }
  };

  const frame = (snapshot: EngineSnapshot, dt: number, onFrameKept?: () => void): void => {
    const next = tickSceneDirectorFrame(
      {
        host,
        scene,
        camera,
        cameraState,
        palette,
        reducedMotion,
        passChain,
        gradeTime,
        holdState,
        roots,
        activeStageId,
        swap,
        syncBackdrop,
        pointerNdc,
      },
      snapshot,
      dt,
      onFrameKept,
    );
    gradeTime = next.gradeTime;
    activeStageId = next.activeStageId;
    swap = next.swap;
  };

  const onPointer = (x: number, y: number): void => {
    pointerNdc = [x, y];
    cameraState.rig.setPointer(x, y);
    forwardStagePointer(activeStageId, x, y, stageViews);
  };

  const bindPointer = (target: HTMLElement): void => {
    cameraState.detachPointer?.();
    cameraState.detachPointer = attachPointer(target, onPointer).detach;
  };

  const resizePasses = (): void => {
    const { clientWidth: w, clientHeight: h } = host.renderer.domElement;
    if (w > 0 && h > 0) {
      resizeDirectorCameraViewport(cameraState, w, h);
      passChain?.resize(w, h);
    }
  };

  const dispose = (): void => {
    sceneEnvironment?.dispose();
    sceneEnvironment = null;
    stageAssets.dispose();
    passChain?.dispose(); passChain = null;
    cameraState.detachPointer?.();
    cameraState.detachPointer = null;
    for (const slot of slots.values()) {
      slot.tracker.release();
    }
    slots.clear();
    roots.clear();
    while (scene.children.length > 0) {
      scene.remove(scene.children[0]!);
    }
  };

  return {
    scene,
    camera,
    build,
    frame,
    onPointer,
    bindPointer,
    resizePasses,
    dispose,
  };
}