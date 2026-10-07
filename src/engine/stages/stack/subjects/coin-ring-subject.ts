import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three';

import { beatWindow } from '../../beat-window';
import type { StageContext } from '../../stage-context';
import { buildCoinFaceTexture } from '../coin-face-texture';
import { resolveSkillCoinFace } from '../skill-icons';
import type { SkillGroup, StackCoinSkill } from '../stack-data';
import type { StackConfig } from '../stack-config';

export type CoinRingPoseParams = {
  progress: number;
  coinWindow: { from: number; to: number };
  orbitTurn: number;
  tuck: number;
  unit: number;
  /** Seconds since enter; drives the wobble and the flip turn (frozen under reduced motion). */
  time: number;
};

export type CoinRingSubject = {
  group: Group;
  pickables: () => Group[];
  pokeFlip: (id: string) => void;
  pokeWave: () => void;
  setHoverSkillId: (id: string | null) => void;
  pose: (params: CoinRingPoseParams) => void;
};

/** Port `coinRing`: a poked coin turns over once in 0.7 s; a wave starts each coin 0.05 s apart. */
const FLIP_S = 0.7;
const WAVE_STEP_S = 0.05;

type Coin = {
  holder: Group;
  orbit: SkillGroup;
  slot: number;
  beat: number;
  phase: number;
  flipAt: number;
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
  const rim = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, metalness: 0.2, roughness: 0.45 }),
  );
  const geo = tracker.track(
    new CylinderGeometry(config.coinRadius, config.coinRadius, config.coinRadius * 0.22, 48),
  );

  const group = new Group();
  // Port: one tilted group per orbit, a spinner inside it, the coins on the spinner.
  const orbitKeys = Object.keys(config.orbits) as SkillGroup[];
  const spinners = new Map<SkillGroup, Group>();
  for (const key of orbitKeys) {
    const [tiltX, tiltZ] = config.orbits[key].tilt;
    const tilt = new Group();
    tilt.rotation.set(tiltX, 0, tiltZ);
    const spinner = new Group();
    tilt.add(spinner);
    group.add(tilt);
    spinners.set(key, spinner);
  }
  const fallback = orbitKeys[orbitKeys.length - 1];
  const perOrbit = new Map<SkillGroup, number>();

  const coins: Coin[] = skills.map((skill, i) => {
    const face = resolveSkillCoinFace({ name: skill.name, icon: skill.icon ?? null, mark: skill.mark });
    const faceMap = tracker.track(buildCoinFaceTexture(face, palette));
    const faceMat = tracker.track(new MeshBasicMaterial({ map: faceMap, toneMapped: false }));
    const body = new Mesh(geo, [rim, faceMat, faceMat]);
    // Cap faces the holder's +Z, so `lookAt(camera)` shows the mark square on.
    body.rotation.x = Math.PI / 2;
    const holder = new Group();
    holder.add(body);
    holder.visible = false;
    holder.userData.pickId = `coin-${skill.id}`;
    holder.userData.skillId = skill.id;
    holder.name = `coin-${skill.id}`;
    const orbit = spinners.has(skill.group) ? skill.group : fallback;
    spinners.get(orbit)!.add(holder);
    const slot = perOrbit.get(orbit) ?? 0;
    perOrbit.set(orbit, slot + 1);
    return {
      holder,
      orbit,
      slot,
      beat: coinBeatFrom(i, skills.length, config.beats.coins.from, config.beats.coins.to),
      phase: i * 1.7,
      flipAt: Number.NEGATIVE_INFINITY,
    };
  });

  const eye = new Vector3();
  let hoverSkillId: string | null = null;
  let now = 0;

  return {
    group,
    pickables: () => coins.map((coin) => coin.holder),
    pokeFlip(id) {
      const coin = coins.find((c) => c.holder.userData.pickId === id);
      if (coin) coin.flipAt = now;
    },
    pokeWave() {
      coins.forEach((coin, i) => (coin.flipAt = now + i * WAVE_STEP_S));
    },
    setHoverSkillId(id) {
      hoverSkillId = id;
    },
    pose({ progress, coinWindow, orbitTurn, tuck, unit, time }) {
      now = time;
      group.scale.setScalar((1 - 0.35 * tuck) * unit);
      for (const key of orbitKeys) {
        spinners.get(key)!.rotation.y = orbitTurn * config.orbits[key].direction;
      }
      ctx.camera.getWorldPosition(eye);
      for (const coin of coins) {
        const local = beatWindow(progress, coin.beat, coin.beat + config.coinPopDuration * 0.12);
        const shown = progress < coinWindow.from || local <= 0 ? 0 : local;
        const { holder } = coin;
        holder.visible = shown > 0.001;
        if (!holder.visible) continue;
        const orbit = config.orbits[coin.orbit];
        const angle = (coin.slot / (perOrbit.get(coin.orbit) ?? 1)) * Math.PI * 2;
        // Port: the coin rides out from the centre and grows from a tenth of its size.
        const r = orbit.radius * shown;
        holder.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
        const hot = hoverSkillId === holder.userData.skillId ? 1 : 0;
        holder.scale.setScalar((0.1 + 0.9 * shown) * (1 + 0.45 * hot));
        // Face the viewer, wobbling a little; a hot coin holds still, a poked one turns over.
        const flip = Math.min(Math.max((time - coin.flipAt) / FLIP_S, 0), 1);
        holder.lookAt(eye);
        holder.rotateY(Math.sin((time + coin.phase) * 1.3) * 0.5 * (1 - hot) + flip * Math.PI * 2);
      }
    },
  };
}
