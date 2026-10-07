import type { PerspectiveCamera, Scene } from 'three';
import type { EngineSnapshot } from '../core/engine/snapshot';
import { viewFor } from '../stages/stage-registry';
import type { StagePalette } from '../stages/stage-context';
import type { SwapTween } from './scene-director-swap';
import {
  applySwapVisuals,
  beginSwap,
  tickSwap,
} from './scene-director-swap';
import { tickDirectorCamera, type DirectorCameraState } from './scene-director-camera';
import {
  gradeAndZoomForFrame,
  tickStageHold,
  type StageHoldState,
} from './scene-director-frame';
import type { PassChain } from './passes/pass-chain';
import type { RendererHost } from './renderer-host';

export type DirectorFrameCtx = {
  host: RendererHost;
  scene: Scene;
  camera: PerspectiveCamera;
  cameraState: DirectorCameraState;
  palette: StagePalette;
  reducedMotion: boolean;
  passChain: PassChain | null;
  gradeTime: number;
  holdState: StageHoldState;
  roots: Map<string, import('three').Group>;
  activeStageId: string | null;
  swap: SwapTween | null;
  syncBackdrop: (tone: EngineSnapshot['sceneTone'], dt: number) => void;
  pointerNdc: [number, number];
};

export function tickSceneDirectorFrame(
  ctx: DirectorFrameCtx,
  snapshot: EngineSnapshot,
  dt: number,
  onFrameKept?: () => void,
): { gradeTime: number; activeStageId: string | null; swap: SwapTween | null } {
  const stageId = snapshot.stageId;
  let { activeStageId, swap, gradeTime } = ctx;

  if (stageId && ctx.roots.has(stageId) && stageId !== activeStageId) {
    swap = beginSwap(swap, activeStageId, stageId, ctx.reducedMotion);
    activeStageId = stageId;
  }

  if (swap) {
    tickSwap(swap, dt);
    applySwapVisuals(swap, ctx.roots, activeStageId ?? stageId);
  }

  ctx.syncBackdrop(snapshot.sceneTone, dt);
  tickStageHold(snapshot, ctx.holdState);
  const { grade, zoom, tint } = gradeAndZoomForFrame(snapshot, ctx.palette);
  tickDirectorCamera(
    ctx.camera,
    ctx.cameraState,
    snapshot.stageId,
    snapshot.localProgress,
    dt,
    ctx.reducedMotion,
    zoom,
  );
  viewFor(snapshot.stageId)?.driveCamera?.(ctx.camera);

  const keepFrame = onFrameKept ?? (() => {});
  if (ctx.passChain) {
    gradeTime += dt;
    const scale = ctx.passChain.render(
      ctx.scene,
      ctx.camera,
      snapshot,
      dt,
      gradeTime,
      grade,
      tint,
      ctx.reducedMotion,
      keepFrame,
      ctx.palette,
      ctx.pointerNdc,
    );
    ctx.host.setRenderScale(scale);
  } else {
    ctx.host.render(ctx.scene, ctx.camera);
  }

  return { gradeTime, activeStageId, swap };
}