import { Group } from 'three';

import {
  createParticles,
  DEFAULT_PARTICLE_CONFIG,
  resolveParticleConfig,
} from '../../../render/vfx';
import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type SparksPoseParams = {
  entry: number;
  driftPhase: number;
  meetX: number;
  unit: number;
  speed: number;
};

export type SparksSubject = {
  group: Group;
  instanceCount: number;
  pose: (params: SparksPoseParams) => void;
  tick: (dt: number, speed: number) => void;
  dispose: () => void;
};

export function buildSparksSubject(ctx: StageContext, config: PlayerConfig): SparksSubject {
  const base = DEFAULT_PARTICLE_CONFIG.spark;
  const resolved = resolveParticleConfig(
    { ...base, count: config.sparks.count, low: { count: config.sparks.count } },
    ctx.tier,
  );
  const particles = createParticles('spark', resolved, ctx.palette);
  ctx.tracker.track(particles.object.geometry);
  const sparkMat = particles.object.material;
  if (!Array.isArray(sparkMat)) ctx.tracker.track(sparkMat);

  const group = new Group();
  group.add(particles.object);
  group.visible = false;

  return {
    group,
    instanceCount: resolved.count,
    pose({ entry, meetX, unit }) {
      group.visible = entry > 0.02;
      particles.setEntry(entry);
      particles.object.position.set(meetX * 0.5, 0, 0.3 * unit);
      particles.object.scale.set(1.3 * unit, unit, 0.5 * unit);
    },
    tick(dt, speed) {
      if (dt <= 0) return;
      particles.update(dt, speed);
    },
    dispose() {
      particles.dispose();
    },
  };
}