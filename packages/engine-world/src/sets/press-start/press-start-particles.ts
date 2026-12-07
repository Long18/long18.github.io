import {
  AdditiveBlending,
  BufferGeometry,
  Clock,
  Float32BufferAttribute,
  Points,
  RawShaderMaterial,
} from 'three';

import { sceneRgb } from '@long18/styles/scene-rgb';

/** Quality tier particle counts: Low 50, Medium 200, High 500. */
export const PARTICLE_COUNTS = {
  low: 50,
  medium: 200,
  high: 500,
} as const satisfies Record<'low' | 'medium' | 'high', number>;

type ParticleData = {
  offset: [number, number, number];
  scale: number;
  phase: number;
  color: [number, number, number];
};

/** Vertex shader for instanced gate particles. */
const VERTEX_SHADER = /* glsl */ `
precision mediump float;
attribute vec3 position;
attribute vec3 offset;
attribute float scale;
attribute float phase;
attribute vec3 color;

uniform float time;
uniform float uProgress;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying float vAlpha;
varying vec3 vColor;

void main() {
  vec3 pos = position + offset;

  float t = time + phase;
  pos.y += sin(t * 0.5) * 0.1;
  pos.x += sin(t * 0.3) * 0.05;
  pos.z += cos(t * 0.4) * 0.05;

  // Fade in/out based on progress through the gate
  float gateProgress = smoothstep(0.0, 0.3, uProgress);
  float gateExit = smoothstep(0.7, 1.0, uProgress);
  float life = 1.0 - gateExit;
  life *= gateProgress;

  // Twinkle effect
  float twinkle = sin(t * 3.0 + phase * 10.0) * 0.3 + 0.7;
  vAlpha = life * twinkle;
  vColor = color;

  // Apply scale
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = scale * (300.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`;

/** Fragment shader for instanced gate particles. */
const FRAGMENT_SHADER = /* glsl */ `
precision mediump float;
varying float vAlpha;
varying vec3 vColor;

void main() {
  // Circular point with soft edge
  float dist = length(gl_PointCoord - vec2(0.5));
  float alpha = smoothstep(0.5, 0.1, dist) * vAlpha;

  // Additive blending for glow
  gl_FragColor = vec4(vColor, alpha);
}
`;

/** Instanced particle system for the press-start gate. */
export class PressStartParticles {
  private readonly points: Points;
  private readonly material: RawShaderMaterial;
  private readonly geometry: BufferGeometry;
  private readonly clock = new Clock();
  private readonly particleData: ParticleData[];
  private readonly count: number;
  private alive = true;

  constructor(tier: 'low' | 'medium' | 'high') {
    this.count = PARTICLE_COUNTS[tier];
    this.particleData = this.generateParticleData(this.count);

    // Create instanced geometry
    this.geometry = new BufferGeometry();
    this.setupGeometry();

    // Create shader material
    this.material = new RawShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        time: { value: 0 },
        uProgress: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 10;
  }

  private generateParticleData(count: number): ParticleData[] {
    const data: ParticleData[] = [];
    const baseColor = sceneRgb('gateParticle');
    const colorVariance = 0.15;

    for (let i = 0; i < count; i += 1) {
      // Distribute particles in a cylindrical volume around the gate
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.5 + Math.random() * 1.5; // 0.5 to 2.0
      const height = -0.5 + Math.random() * 2.5; // -0.5 to 2.0

      data.push({
        offset: [
          Math.cos(angle) * radius,
          height,
          Math.sin(angle) * radius,
        ],
        scale: 0.5 + Math.random() * 0.8, // 0.5 to 1.3
        phase: Math.random() * Math.PI * 2,
        color: [
          baseColor[0] * (1 - colorVariance + Math.random() * colorVariance * 2),
          baseColor[1] * (1 - colorVariance + Math.random() * colorVariance * 2),
          baseColor[2] * (1 - colorVariance + Math.random() * colorVariance * 2),
        ],
      });
    }
    return data;
  }

  private setupGeometry(): void {
    const { count } = this;
    const positions = new Float32Array(count * 3);
    const offsets = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    // Base geometry: a single point at origin, instanced
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const { offset, scale, phase, color } = this.particleData[i];
      offsets[i * 3] = offset[0];
      offsets[i * 3 + 1] = offset[1];
      offsets[i * 3 + 2] = offset[2];
      scales[i] = scale;
      phases[i] = phase;
      colors[i * 3] = color[0];
      colors[i * 3 + 1] = color[1];
      colors[i * 3 + 2] = color[2];
    }

    this.geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    this.geometry.setAttribute('offset', new Float32BufferAttribute(offsets, 3));
    this.geometry.setAttribute('scale', new Float32BufferAttribute(scales, 1));
    this.geometry.setAttribute('phase', new Float32BufferAttribute(phases, 1));
    this.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  }

  /** Returns the Three.js Points object to add to the scene. */
  getObject(): Points {
    return this.points;
  }

  /** Updates the particle system. `progress` is the gate hold progress 0..1. */
  update(progress: number): void {
    if (!this.alive) return;
    const time = this.clock.getElapsedTime();
    this.material.uniforms.time.value = time;
    this.material.uniforms.uProgress.value = progress;
  }

  /** Releases all GPU resources. */
  dispose(): void {
    this.alive = false;
    this.geometry.dispose();
    this.material.dispose();
  }
}