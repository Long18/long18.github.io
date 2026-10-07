import { Group, ShaderMaterial } from 'three';

import {
  createParticles,
  DEFAULT_PARTICLE_CONFIG,
  resolveParticleConfig,
} from '../../../render/vfx';
import type { StageContext } from '../../stage-context';
import type { ShippedConfig } from '../shipped-config';

export type DustPoseParams = {
  visible: number;
  time: number;
  speed: number;
  extent: [number, number];
};

export type DustSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: DustPoseParams) => void;
};

export function buildDustSubject(ctx: StageContext, config: ShippedConfig): DustSubject {
  const base = DEFAULT_PARTICLE_CONFIG.dust;
  const resolved = resolveParticleConfig(
    { ...base, count: base.count, low: { count: config.dust.count } },
    ctx.tier,
  );
  const handle = createParticles('dust', resolved, ctx.palette);
  ctx.tracker.track({ dispose: () => handle.dispose() });
  const mesh = handle.object;
  mesh.scale.set(0.9, 0.9, 6);

  const group = new Group();
  group.add(mesh);

  return {
    group,
    instanceCount: resolved.count,
    pose({ visible, time, speed, extent }) {
      const alpha = Math.min(Math.max(visible, 0), 1);
      group.visible = alpha > 0.02;
      mesh.scale.set(extent[0] * 0.9, extent[1] * 0.9, 6);
      handle.setEntry(alpha);
      const mat = mesh.material as ShaderMaterial;
      mat.uniforms.uOpacity.value = base.opacity * alpha;
      handle.update(time, speed);
    },
  };
}