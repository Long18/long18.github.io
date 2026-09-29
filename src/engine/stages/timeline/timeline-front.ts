import type { Group, Object3D, Scene } from 'three';

let yearsRoot: Group | null = null;

export function registerTimelineYears(group: Group): void {
  yearsRoot = group;
}

export function mountTimelineYearsFront(frontScene: Scene, stageRoot: Object3D): void {
  if (!yearsRoot) return;
  if (yearsRoot.parent === stageRoot) stageRoot.remove(yearsRoot);
  if (yearsRoot.parent !== frontScene) {
    yearsRoot.userData.stageId = 'timeline';
    frontScene.add(yearsRoot);
  }
}

export function clearTimelineFrontRegistry(): void {
  yearsRoot = null;
}