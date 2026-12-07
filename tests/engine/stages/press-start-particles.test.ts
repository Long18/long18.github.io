import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { BufferGeometry, Points, RawShaderMaterial } from 'three';

import { PressStartParticles, PARTICLE_COUNTS } from '@long18/engine-world/sets/press-start/press-start-particles';
import { sceneRgb } from '@long18/styles/scene-rgb';

describe('PressStartParticles', () => {
  let particles: PressStartParticles;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (particles) {
      particles.dispose();
    }
  });

  describe('Quality tier particle counts', () => {
    it('creates 50 particles for low tier', () => {
      particles = new PressStartParticles('low');
      expect(PARTICLE_COUNTS.low).toBe(50);
    });

    it('creates 200 particles for medium tier', () => {
      particles = new PressStartParticles('medium');
      expect(PARTICLE_COUNTS.medium).toBe(200);
    });

    it('creates 500 particles for high tier', () => {
      particles = new PressStartParticles('high');
      expect(PARTICLE_COUNTS.high).toBe(500);
    });
  });

  describe('Construction', () => {
    it('creates a Points object', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      expect(obj).toBeDefined();
      expect(obj).toBeInstanceOf(Points);
    });

    it('sets frustumCulled to false', () => {
      particles = new PressStartParticles('medium');
      expect(particles.getObject().frustumCulled).toBe(false);
    });

    it('sets renderOrder to 10', () => {
      particles = new PressStartParticles('medium');
      expect(particles.getObject().renderOrder).toBe(10);
    });

    it('uses gateParticle color from scene palette', () => {
      particles = new PressStartParticles('medium');
      const [r, g, b] = sceneRgb('gateParticle');
      // #ceb15a = rgb(206, 177, 90)
      expect(r).toBeCloseTo(206 / 255, 3);
      expect(g).toBeCloseTo(177 / 255, 3);
      expect(b).toBeCloseTo(90 / 255, 3);
    });

    it('creates geometry with position attribute', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      expect(obj.geometry).toBeInstanceOf(BufferGeometry);
      expect(obj.geometry.getAttribute('position')).toBeDefined();
    });

    it('creates material with correct uniforms', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      expect(obj.material).toBeInstanceOf(RawShaderMaterial);
      const material = obj.material as RawShaderMaterial;
      expect(material.uniforms.time).toBeDefined();
      expect(material.uniforms.uProgress).toBeDefined();
      expect(material.blending).toBeDefined();
      expect(material.depthWrite).toBe(false);
      expect(material.transparent).toBe(true);
    });

    it('declares what a raw shader gets no prefix for', () => {
      particles = new PressStartParticles('medium');
      const material = particles.getObject().material as RawShaderMaterial;
      expect(material.vertexShader).toMatch(/precision \w+ float;/);
      expect(material.vertexShader).toContain('attribute vec3 position;');
      expect(material.vertexShader).toContain('uniform mat4 modelViewMatrix;');
      expect(material.vertexShader).toContain('uniform mat4 projectionMatrix;');
      expect(material.fragmentShader).toMatch(/precision \w+ float;/);
    });
  });

  describe('Update', () => {
    it('updates time and progress uniforms', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      const material = obj.material as RawShaderMaterial;

      particles.update(0.5);

      expect(material.uniforms.uProgress.value).toBe(0.5);
      expect(material.uniforms.time.value).toBeGreaterThanOrEqual(0);
    });

    it('does not crash after dispose', () => {
      particles = new PressStartParticles('medium');
      particles.dispose();

      // After dispose, update should not crash
      expect(() => particles.update(0.5)).not.toThrow();
    });
  });

  describe('Dispose', () => {
    it('disposes geometry', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      const geometry = obj.geometry as BufferGeometry;
      const disposeSpy = vi.spyOn(geometry, 'dispose');

      particles.dispose();

      expect(disposeSpy).toHaveBeenCalled();
    });

    it('disposes material', () => {
      particles = new PressStartParticles('medium');
      const obj = particles.getObject();
      const material = obj.material as RawShaderMaterial;
      const disposeSpy = vi.spyOn(material, 'dispose');

      particles.dispose();

      expect(disposeSpy).toHaveBeenCalled();
    });
  });
});

describe('PARTICLE_COUNTS constant', () => {
  it('exports correct counts for all tiers', () => {
    expect(PARTICLE_COUNTS).toEqual({
      low: 50,
      medium: 200,
      high: 500,
    });
  });

  it('has exactly three tiers', () => {
    expect(Object.keys(PARTICLE_COUNTS)).toHaveLength(3);
  });
});

describe('sceneRgb gateParticle', () => {
  it('matches the CSS token --scene-gate-particle (#ceb15a)', () => {
    const [r, g, b] = sceneRgb('gateParticle');
    expect(r).toBeCloseTo(206 / 255, 3);
    expect(g).toBeCloseTo(177 / 255, 3);
    expect(b).toBeCloseTo(90 / 255, 3);
  });
});