import {
  AdditiveBlending,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
} from 'three';

import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';

export type TunnelRingsPoseParams = {
  progress: number;
  travel: number;
  time: number;
  hold: number;
  flight: number;
  backdropDim: { from: number; to: number };
};

export type TunnelRingsSubject = {
  group: Group;
  pose: (params: TunnelRingsPoseParams) => void;
};

function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

function envelope(z: number, zFar: number, zNear: number): number {
  return smoothstep((z - zFar) / 9) * (1 - smoothstep((z - (zNear - 3)) / 3));
}

export function buildTunnelRingsSubject(ctx: StageContext, config: StackConfig): TunnelRingsSubject {
  const { palette, tracker } = ctx;
  const count = config.tunnel.ringCount;
  const geo = tracker.track(new RingGeometry(1.96, 2, 48));
  const span = config.tunnel.zNear - config.tunnel.zFar;

  const rings = Array.from({ length: count }, (_, i) => {
    const material = tracker.track(
      new MeshBasicMaterial({
        color: palette.accent,
        transparent: true,
        opacity: 0,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    const mesh = new Mesh(geo, material);
    mesh.frustumCulled = false;
    return { mesh, material, at: i / count };
  });

  const group = new Group();
  if (rings.length > 0) group.add(...rings.map((r) => r.mesh));

  const along = (phase: number, shift: number): number =>
    config.tunnel.zFar + ((((phase + shift / span) % 1) + 1) % 1) * span;

  return {
    group,
    pose({ progress, travel, time, hold, flight }) {
      const gain = 0.12 + 0.9 * hold + 1.2 * flight;
      const shift = travel + progress * 9;
      const holdPulse = 1 + 2 * hold;
      for (const [i, ring] of rings.entries()) {
        const z = along(ring.at, shift);
        ring.mesh.position.z = z;
        const pulse = (0.7 + 0.3 * Math.sin(time * 2.2 + i * 0.9)) * holdPulse;
        ring.material.opacity = Math.min(envelope(z, config.tunnel.zFar, config.tunnel.zNear) * 0.5 * pulse * gain, 1);
      }
    },
  };
}