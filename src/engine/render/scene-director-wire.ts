import { DirectionalLight, type Scene } from 'three';

import type { StageContext } from '../stages/stage-context';
import { viewFor } from '../stages/stage-registry';
import type { StageView } from '../stages/stage-view';

export function resolveStageView(
  stageId: string,
  stageViews?: ReadonlyMap<string, StageView<StageContext>>,
): StageView<StageContext> | undefined {
  return stageViews?.get(stageId) ?? viewFor(stageId);
}

export function forwardStagePointer(
  stageId: string | null,
  x: number,
  y: number,
  stageViews?: ReadonlyMap<string, StageView<StageContext>>,
): void {
  if (!stageId) return;
  resolveStageView(stageId, stageViews)?.pointer?.(x, y);
}

export function mountStageFrontScenes(
  frontScene: Scene,
  stageIds: readonly string[],
  stageViews?: ReadonlyMap<string, StageView<StageContext>>,
  lightFrom?: Scene,
): void {
  // The front scene renders after the frost on its own; without the room environment its physical materials go black.
  if (lightFrom) {
    frontScene.environment = lightFrom.environment;
    frontScene.environmentIntensity = lightFrom.environmentIntensity;
    // The key light lives on the main scene. The hand renders here, after the frost, so it needs its own.
    const key = new DirectionalLight(0xffffff, 1.1);
    key.position.set(2.5, 4, 5);
    frontScene.add(key);
  }
  for (const id of stageIds) {
    resolveStageView(id, stageViews)?.mountFront?.(frontScene);
  }
}

export function syncFrontSceneVisibility(frontScene: Scene, activeStageId: string | null): void {
  for (const child of frontScene.children) {
    const stageId = child.userData.stageId as string | undefined;
    child.visible = !stageId || stageId === activeStageId;
  }
}