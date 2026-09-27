import { describe, expect, it, vi } from 'vitest';
import { InstancedMesh, ShaderMaterial } from 'three';

import type { StagePalette } from '../../../../src/engine/stages/stage-context';
import {
  DEFAULT_PARTICLE_CONFIG,
  PARTICLE_KINDS,
  createParticles,
  resolveParticleConfig,
} from '../../../../src/engine/render/vfx';

const palette: StagePalette = {
  ink: '#1a1a1a',
  inkRaised: '#333333',
  paper: '#f5f1e8',
  paperSunk: '#e8e0d0',
  accentSoft: '#ffe8a3',
  accent: '#ffd54f',
  accentStrong: '#f0b429',
  signal: '#e85d04',
};

describe('createParticles', () => {
  it.each(PARTICLE_KINDS)('builds an InstancedMesh for %s at the configured count', (kind) => {
    const config = DEFAULT_PARTICLE_CONFIG[kind];
    const handle = createParticles(kind, config, palette);
    expect(handle.object).toBeInstanceOf(InstancedMesh);
    expect(handle.object.count).toBe(config.count);
    handle.dispose();
  });

  it('uses fewer instances on the low tier', () => {
    for (const kind of PARTICLE_KINDS) {
      const base = DEFAULT_PARTICLE_CONFIG[kind];
      const resolved = resolveParticleConfig(base, 'low');
      expect(resolved.count).toBeLessThan(base.count);
      const handle = createParticles(kind, resolved, palette);
      expect(handle.object.count).toBe(resolved.count);
      handle.dispose();
    }
  });

  it('update only mutates existing uniform values', () => {
    const handle = createParticles('dust', DEFAULT_PARTICLE_CONFIG.dust, palette);
    const material = handle.object.material as ShaderMaterial;
    const uniforms = material.uniforms;
    const refs = {
      uTime: uniforms.uTime,
      uSwirl: uniforms.uSwirl,
      uEntry: uniforms.uEntry,
    };
    handle.setEntry(0.5);
    handle.update(0.1, 0.2);
    handle.update(0.2, 0.8);
    expect(uniforms.uTime).toBe(refs.uTime);
    expect(uniforms.uSwirl).toBe(refs.uSwirl);
    expect(uniforms.uEntry).toBe(refs.uEntry);
    expect(uniforms.uTime.value).toBe(0.2);
    expect(uniforms.uEntry.value).toBe(0.5);
    expect(uniforms.uSwirl.value).toBeGreaterThan(0);
    handle.dispose();
  });

  it('dispose releases geometry and material', () => {
    const handle = createParticles('spark', DEFAULT_PARTICLE_CONFIG.spark, palette);
    const { geometry } = handle.object;
    const material = handle.object.material as ShaderMaterial;
    const geoSpy = vi.spyOn(geometry, 'dispose');
    const matSpy = vi.spyOn(material, 'dispose');
    handle.dispose();
    expect(geoSpy).toHaveBeenCalledOnce();
    expect(matSpy).toHaveBeenCalledOnce();
  });
});