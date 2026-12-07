import { CircleGeometry, DataTexture, DoubleSide, Mesh, RGBAFormat, ShaderMaterial, Vector2, Vector3 } from 'three';

import { BURN_FRAG, BURN_VERT } from '@long18/engine-world/sets/stack/stack-burn-shader';
import { sceneRgb } from '@long18/styles/scene-rgb';

/**
 * Zero's stage-1 portal: a white disc burned open from the centre with a yellow ember (the same burn shader as the bills,
 * direction in2out), at (0.5643, 0.947, 0.4), turned a quarter round y, scale 1.5. `progress(t)` is hv(t, 0, 0.43).
 */
export function buildPortal() {
  const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat);
  white.needsUpdate = true;
  const geometry = new CircleGeometry(0.5, 64);
  const material = new ShaderMaterial({
    vertexShader: BURN_VERT,
    fragmentShader: BURN_FRAG,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      uTexture: { value: white },
      uBurnProgress: { value: 0 },
      uBurnScale: { value: 4 },
      uEmberWidth: { value: 0.001 },
      uCharWidth: { value: 0.18 },
      uBurnDirection: { value: 0 },
      uAspect: { value: 1 },
      uEmberColor: { value: new Vector3(...sceneRgb('playerGlow')) },
      uEmberTip: { value: new Vector3(...sceneRgb('playerPortalTip')) },
      uCharColor: { value: new Vector3(...sceneRgb('playerPortalChar')) },
      uSeed: { value: 0 },
      uBurnDelay: { value: 0 },
      uBurnSpeed: { value: 1 },
      uTime: { value: 0 },
      uWaveAmp: { value: 0 },
      uWaveFreq: { value: 8 },
      uTexOffset: { value: new Vector2(0, 0) },
      uTexScale: { value: new Vector2(1, 1) },
      uTexRotate: { value: 0 },
    },
  });
  const mesh = new Mesh(geometry, material);
  mesh.position.set(0.5643, 0.947, 0.4);
  mesh.rotation.y = Math.PI / 2;
  mesh.scale.setScalar(1.5);
  return {
    mesh,
    update(t: number, time: number) {
      const p = Math.min(1, Math.max(0, t / 0.43));
      material.uniforms.uBurnProgress!.value = p;
      material.uniforms.uEmberWidth!.value = 0.001 + p * 0.499;
      material.uniforms.uTime!.value = time;
      mesh.visible = p < 0.999;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      white.dispose();
    },
  };
}
