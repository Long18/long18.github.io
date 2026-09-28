import { Group, ShaderMaterial } from 'three';

import { createParticles } from '../../../render/vfx/create-particles';
import {
  DEFAULT_PARTICLE_CONFIG,
  resolveParticleConfig,
} from '../../../render/vfx/particle-config';
import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';

export type EmbersPoseParams = {
  entry: number;
  fade: number;
  driftPhase: number;
  scrollSpeed: number;
};

export type EmbersSubject = {
  group: Group;
  instanceCount: number;
  usesGpuParticles: boolean;
  pose: (params: EmbersPoseParams) => void;
};

export function buildEmbersSubject(ctx: StageContext, config: StackConfig): EmbersSubject {
  const base = resolveParticleConfig(DEFAULT_PARTICLE_CONFIG.ember, ctx.tier);
  const resolved = { ...base, count: config.embers.count };
  const particles = createParticles('ember', resolved, ctx.palette);
  ctx.tracker.track({ dispose: () => particles.dispose() });

  const group = new Group();
  group.add(particles.object);

  return {
    group,
    instanceCount: resolved.count,
    usesGpuParticles: true,
    pose({ entry, fade, driftPhase, scrollSpeed }) {
      group.visible = entry > 0.02;
      particles.setEntry(entry * (1 - fade));
      particles.update(driftPhase, scrollSpeed);
      const material = particles.object.material;
      if (material instanceof ShaderMaterial) {
        material.uniforms.uOpacity.value = 0.85 * entry * (1 - fade);
      }
    },
  };
}