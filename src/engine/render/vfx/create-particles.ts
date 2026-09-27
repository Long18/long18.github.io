import {
  Color,
  CustomBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from 'three';

import type { StagePalette } from '../../stages/stage-context';

import type { ParticleConfig } from './particle-config';
import type { ParticleKind } from './particle-kind';
import { PARTICLE_KIND_INDEX } from './particle-kind';
import { fillParticleInstanceData } from './particle-seed-data';
import { PARTICLE_FRAGMENT, particleVertexShader } from './particle-shaders.glsl';

export type ParticleHandle = {
  object: InstancedMesh;
  update: (time: number, speed: number) => void;
  setEntry: (t: number) => void;
  dispose: () => void;
};

function clamp01(x: number): number {
  return Math.min(Math.max(x, 0), 1);
}

export function createParticles(
  kind: ParticleKind,
  config: ParticleConfig,
  palette: StagePalette,
): ParticleHandle {
  const { offsets, seeds } = fillParticleInstanceData(config.count, config.box, config.seed);
  const geometry = new PlaneGeometry(1, 1);
  geometry.setAttribute('aOffset', new InstancedBufferAttribute(offsets, 3));
  geometry.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 4));

  const additive = kind !== 'petal';
  const drift = new Vector3(config.drift[0], config.drift[1] + config.rise, config.drift[2]);
  const uniforms = {
    uTime: { value: 0 },
    uSwirl: { value: 0 },
    uEntry: { value: 1 },
    uCentre: { value: new Vector3(...config.centre) },
    uBox: { value: new Vector3(...config.box) },
    uDrift: { value: drift },
    uKind: { value: PARTICLE_KIND_INDEX[kind] },
    uColor: { value: new Color(palette[config.colorKey]) },
    uOpacity: { value: config.opacity },
  };

  const material = new ShaderMaterial({
    uniforms,
    vertexShader: particleVertexShader(config.size[0], config.size[1]),
    fragmentShader: PARTICLE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: additive ? OneFactor : OneMinusSrcAlphaFactor,
    side: DoubleSide,
  });

  const mesh = new InstancedMesh(geometry, material, config.count);
  mesh.frustumCulled = false;
  mesh.userData.noPick = true;
  mesh.raycast = () => {};

  let entry = 1;
  let swirl = 0;
  let prevTime: number | null = null;

  return {
    object: mesh,
    setEntry(t: number) {
      entry = clamp01(t);
      uniforms.uEntry.value = entry;
    },
    update(time: number, speed: number) {
      const dt = prevTime === null ? 0 : Math.max(0, time - prevTime);
      prevTime = time;
      uniforms.uTime.value = time;
      swirl += dt * config.swirl * (1 + 3 * speed) * entry;
      uniforms.uSwirl.value = swirl;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}