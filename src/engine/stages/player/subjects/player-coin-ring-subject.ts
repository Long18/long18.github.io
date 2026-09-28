import { CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';

import { beatWindow, beatActive } from '../../beat-window';
import type { StageContext } from '../../stage-context';
import type { PlayerConfig } from '../player-config';

export type PlayerCoinRingPose = {
  progress: number;
  meetX: number;
  meetY: number;
  unit: number;
  orbitAngle: number;
};

export type PlayerCoinRingSubject = {
  group: Group;
  pickables: () => Group[];
  pokeWave: () => void;
  pokeFlip: (id: string) => void;
  pose: (params: PlayerCoinRingPose) => void;
};

export function buildPlayerCoinRingSubject(
  ctx: StageContext,
  config: PlayerConfig,
): PlayerCoinRingSubject {
  const { palette, tracker } = ctx;
  const rim = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, metalness: 0.25, roughness: 0.6 }),
  );
  const face = tracker.track(
    new MeshStandardMaterial({ color: palette.paper, roughness: 0.85 }),
  );
  const geo = tracker.track(new CylinderGeometry(config.coins.radius, config.coins.radius, 0.02, 20));
  const rimGeo = tracker.track(
    new CylinderGeometry(config.coins.radius * 1.05, config.coins.radius * 1.05, 0.024, 20),
  );

  const flipOffset = new Map<number, number>();

  const coins = config.coins.popAt.map((pop, index) => {
    const holder = new Group();
    const disc = new Mesh(geo, face);
    const ring = new Mesh(rimGeo, rim);
    holder.add(disc, ring);
    holder.userData.pickId = `player-coin-${index}`;
    holder.name = `player-coin-${index}`;
    return { holder, pop, hide: config.coins.hideAt[index] ?? 1, index };
  });

  const group = new Group();
  group.add(...coins.map((c) => c.holder));

  const waveFlip = () => {
    for (const { index } of coins) {
      flipOffset.set(index, (flipOffset.get(index) ?? 0) + Math.PI);
    }
  };

  return {
    group,
    pickables: () => coins.map((c) => c.holder),
    pokeWave: waveFlip,
    pokeFlip(id) {
      const index = Number(id.replace('player-coin-', ''));
      if (Number.isFinite(index)) {
        flipOffset.set(index, (flipOffset.get(index) ?? 0) + Math.PI);
      }
    },
    pose({ progress, meetX, meetY, unit, orbitAngle }) {
      const radius = config.coins.orbitRadius * unit;
      coins.forEach(({ holder, pop, hide, index }) => {
        const appear = beatWindow(progress, pop, pop + 0.045);
        const retreat =
          progress > hide ? 1 - beatWindow(progress, hide, hide + 0.045) : 1;
        const inWindow = beatActive(progress, pop, hide + 0.045);
        const flip = flipOffset.get(index) ?? 0;
        const angle = orbitAngle + (index / coins.length) * Math.PI * 2;
        holder.position.set(
          meetX + Math.cos(angle) * radius,
          meetY + Math.sin(angle) * radius * 0.25,
          0.05,
        );
        holder.rotation.set(0.35, angle, flip % (Math.PI * 2));
        const scale = inWindow ? Math.max(0.08, appear * retreat * 0.35) : 0;
        holder.scale.setScalar(scale);
        holder.visible = scale > 0.02;
      });
    },
  };
}