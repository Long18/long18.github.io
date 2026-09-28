import { CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';

import { beatWindow } from '../../beat-window';
import type { StageContext } from '../../stage-context';
import { buildCoinFaceTexture } from '../coin-face-texture';
import { resolveSkillCoinFace } from '../skill-icons';
import type { StackCoinSkill } from '../stack-data';
import type { StackConfig } from '../stack-config';

export type CoinRingPoseParams = {
  progress: number;
  coinWindow: { from: number; to: number };
  orbitTurn: number;
  tuck: number;
  unit: number;
};

export type CoinRingSubject = {
  group: Group;
  pickables: () => Group[];
  pokeFlip: (id: string) => void;
  pokeWave: () => void;
  setHoverSkillId: (id: string | null) => void;
  pose: (params: CoinRingPoseParams) => void;
};

function coinBeatFrom(index: number, total: number, from: number, to: number): number {
  if (total <= 1) return from;
  return from + ((to - from) * index) / (total - 1);
}

export function buildCoinRingSubject(
  ctx: StageContext,
  config: StackConfig,
  skills: StackCoinSkill[],
): CoinRingSubject {
  const { palette, tracker } = ctx;
  const rim = tracker.track(new MeshStandardMaterial({ color: palette.accent, metalness: 0.2 }));
  const geo = tracker.track(
    new CylinderGeometry(config.coinRadius, config.coinRadius, 0.02, 24),
  );

  const beats = skills.map((_, i) =>
    coinBeatFrom(i, skills.length, config.beats.coins.from, config.beats.coins.to),
  );

  const coins = skills.map((skill, i) => {
    const face = resolveSkillCoinFace({
      name: skill.name,
      icon: skill.icon ?? null,
      mark: skill.mark,
    });
    const faceMap = tracker.track(buildCoinFaceTexture(face, palette));
    const coinMat = tracker.track(
      new MeshStandardMaterial({ color: palette.paper, map: faceMap, roughness: 0.85 }),
    );
    const coin = new Mesh(geo, coinMat);
    const rimMesh = new Mesh(
      tracker.track(new CylinderGeometry(config.coinRadius * 1.04, config.coinRadius * 1.04, 0.024, 24)),
      rim,
    );
    const holder = new Group();
    holder.add(coin, rimMesh);
    holder.visible = false;
    holder.userData.skillGroup = skill.group;
    holder.userData.beat = beats[i];
    holder.userData.pickId = `coin-${skill.id}`;
    holder.userData.skillId = skill.id;
    holder.name = `coin-${skill.id}`;
    return holder;
  });

  const flipOffset = new Map<string, number>();
  let hoverSkillId: string | null = null;

  const group = new Group();
  if (coins.length > 0) group.add(...coins);

  const placeOnOrbit = (
    holder: Group,
    angle: number,
    orbit: (typeof config.orbits)['engine'],
    pop: number,
    flipX: number,
    hot: number,
  ): void => {
    const [tiltX, tiltZ] = orbit.tilt;
    const r = orbit.radius * (1 - 0.35 * 0);
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = Math.sin(tiltX) * r * 0.3;
    holder.position.set(x, y, z);
    holder.rotation.set(tiltX + flipX, angle, tiltZ);
    const s = Math.max(0.08, pop) * (1 + 0.45 * hot);
    holder.scale.setScalar(s);
    holder.visible = pop > 0.02;
  };

  return {
    group,
    pickables: () => coins,
    pokeFlip(id) {
      flipOffset.set(id, (flipOffset.get(id) ?? 0) + Math.PI);
    },
    pokeWave() {
      for (const holder of coins) {
        const pickId = holder.userData.pickId as string;
        flipOffset.set(pickId, (flipOffset.get(pickId) ?? 0) + Math.PI);
      }
    },
    setHoverSkillId(id) {
      hoverSkillId = id;
    },
    pose({ progress, coinWindow, orbitTurn, tuck, unit }) {
      group.scale.setScalar((1 - 0.35 * tuck) * unit);
      let idx = 0;
      for (const holder of coins) {
        const beat = holder.userData.beat as number;
        const local = beatWindow(progress, beat, beat + config.coinPopDuration * 0.12);
        const pop = local <= 0 ? 0 : 0.1 + 0.9 * local;
        const groupKey = holder.userData.skillGroup as keyof typeof config.orbits;
        const orbit = config.orbits[groupKey] ?? config.orbits.engine;
        const baseAngle = orbitTurn * orbit.direction + (idx / Math.max(coins.length, 1)) * Math.PI * 2;
        const pickId = holder.userData.pickId as string;
        const skillId = holder.userData.skillId as string;
        const flip = flipOffset.get(pickId) ?? 0;
        const hot = hoverSkillId === skillId ? 1 : 0;
        placeOnOrbit(holder, baseAngle, orbit, pop, flip, hot);
        if (progress < coinWindow.from) holder.visible = false;
        idx += 1;
      }
    },
  };
}