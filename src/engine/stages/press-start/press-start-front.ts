import type { Group, Object3D, Scene } from 'three';

let handRoot: Group | null = null;

export function registerPressStartHand(group: Group): void {
  handRoot = group;
}

export function mountPressStartHandFront(frontScene: Scene, stageRoot: Object3D): void {
  if (!handRoot) return;
  if (handRoot.parent === stageRoot) stageRoot.remove(handRoot);
  if (handRoot.parent !== frontScene) {
    handRoot.userData.stageId = 'press-start';
    frontScene.add(handRoot);
  }
}

export function clearPressStartFrontRegistry(): void {
  handRoot = null;
}