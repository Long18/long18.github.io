import { DirectionalLight, Fog, HemisphereLight, type Scene } from 'three';

import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/** The paper the world clears to and fades into. */
export const PAPER = SCENE_COLOURS.inkPaper;
const WHITE = SCENE_COLOURS.inkWhite;

/** Paper fog, sky fill and one sun; the sun casts shadows only when the tier allows. */
export function lightWorld(scene: Scene, shadows: boolean): void {
  scene.fog = new Fog(PAPER, 30, 140);
  scene.add(new HemisphereLight(WHITE, PAPER, 0.75));
  const sun = new DirectionalLight(WHITE, 1.35);
  sun.position.set(-6, 14, 10);
  sun.castShadow = shadows;
  if (shadows) {
    sun.shadow.mapSize.set(1024, 1024);
    const cam = sun.shadow.camera;
    cam.near = 1;
    cam.far = 80;
    cam.left = cam.bottom = -30;
    cam.right = cam.top = 30;
  }
  scene.add(sun);
}
