import {
  type Scene,
  DirectionalLight,
  PMREMGenerator,
  type WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import type { QualityTier } from '../../core/quality/quality-manager';

const ENV_INTENSITY = 0.55;
const PMREM_SIGMA = 0.04;
const SHADOW_MAP_HIGH = 2048;

export type SceneEnvironment = {
  keyLight: DirectionalLight;
  dispose: () => void;
};

export function shadowMapSizeForTier(tier: QualityTier): number | null {
  return tier === 'high' ? SHADOW_MAP_HIGH : null;
}

/** Room PMREM + prototype key light; shadow maps only on the top tier. */
export function installSceneEnvironment(
  renderer: WebGLRenderer,
  scene: Scene,
  tier: QualityTier,
): SceneEnvironment {
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, PMREM_SIGMA).texture;
  scene.environment = envMap;
  scene.environmentIntensity = ENV_INTENSITY;

  const keyLight = new DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(2.5, 4, 5);
  scene.add(keyLight);

  const shadowSize = shadowMapSizeForTier(tier);
  if (shadowSize !== null) {
    renderer.shadowMap.enabled = true;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  } else {
    renderer.shadowMap.enabled = false;
    keyLight.castShadow = false;
  }

  return {
    keyLight,
    dispose: () => {
      scene.remove(keyLight);
      keyLight.dispose();
      envMap.dispose();
      pmrem.dispose();
    },
  };
}