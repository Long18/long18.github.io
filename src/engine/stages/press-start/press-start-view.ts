import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { beatWindow } from '../beat-window';
import {
  getPressStartConfig,
  pressStartCamera,
  type PressStartConfig,
} from './press-start-config';
import { buildBackdropSubject, type BackdropSubject } from './subjects/backdrop-subject';
import {
  buildFrostParticlesSubject,
  type FrostParticlesSubject,
} from './subjects/frost-particles-subject';
import { buildHandModelSubject } from './subjects/hand-model-subject';
import { buildHandSubject, type HandSubject } from './subjects/hand-subject';

function completeFractions(cfg: PressStartConfig): {
  hand: number;
  frost: number;
  paper: number;
} {
  const d = cfg.complete.durationS;
  return {
    hand: cfg.complete.handDropS / d,
    frost: cfg.complete.frostMeltS / d,
    paper: cfg.complete.paperFillS / d,
  };
}

function applyScrub(
  t: number,
  cfg: PressStartConfig,
  hand: HandSubject,
  backdrop: BackdropSubject,
  particles: FrostParticlesSubject,
  idleSway = 0,
  pokeGlow = 0,
): void {
  const { beats } = cfg;
  const ready = beatWindow(t, beats.ready.from, beats.ready.to);
  const draw = beatWindow(t, beats.drawing.from, beats.drawing.to);
  const loading = t < beats.loading.to ? 1 : 0;
  const completeU = beatWindow(t, beats.complete.from, beats.complete.to);
  const frac = completeFractions(cfg);

  const rise = t >= beats.ready.from ? Math.min(ready, 1) : 0;
  const drop = beatWindow(completeU, 0, frac.hand);
  const glow = Math.min(1, draw + pokeGlow);
  const sceneReveal =
    loading < 1 ? beatWindow(t, beats.ready.from, beats.drawing.from) : 1;
  const frostOpacity = 1 - beatWindow(completeU, 0, frac.frost);
  const paperFill = beatWindow(completeU, 0, frac.paper);
  const particleVisible =
    t >= beats.ready.from ? 1 - beatWindow(completeU, 0, frac.frost) : 0;

  hand.pose({ rise, drop, glow, idleSway });
  backdrop.pose({ sceneReveal, frostOpacity, paperFill });
  particles.pose({
    visible: particleVisible,
    melt: beatWindow(completeU, 0, frac.frost),
  });
}

export type PressStartStageView = StageView<StageContext> & {
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};

export function createPressStartView(): PressStartStageView {
  let ctx: StageContext | undefined;
  let cfg: PressStartConfig;
  let hand: HandSubject;
  let backdrop: BackdropSubject;
  let particles: FrostParticlesSubject;
  let scrubT = 0;
  let ambient = 0;
  let pokeGlow = 0;

  return {
    pickables() {
      return hand ? [hand.group] : [];
    },
    poke(id) {
      if (id === 'hand') pokeGlow = 1;
    },
    camera: pressStartCamera,
    async build(context, signal) {
      ctx = context;
      cfg = getPressStartConfig(context.tier);
      if (context.assets) {
        try {
          hand = await buildHandModelSubject(context);
        } catch (error) {
          if (signal.aborted) throw error;
          hand = buildHandSubject(context);
        }
      } else {
        hand = buildHandSubject(context);
      }
      backdrop = buildBackdropSubject(context);
      particles = buildFrostParticlesSubject(context, cfg.particles.count);
      context.root.add(backdrop.group, particles.group, hand.group);
    },
    enter() {
      scrubT = 0;
      applyScrub(0, cfg, hand, backdrop, particles);
    },
    scrub(t) {
      scrubT = t;
      applyScrub(t, cfg, hand, backdrop, particles);
    },
    update(dt, _speed = 0) {
      void _speed;
      if (!ctx) return;
      if (pokeGlow > 0) pokeGlow = Math.max(0, pokeGlow - dt / 0.35);
      if (ctx.reducedMotion) {
        applyScrub(scrubT, cfg, hand, backdrop, particles, 0, pokeGlow);
        return;
      }
      ambient += dt;
      const sway = Math.sin(ambient * 1.2) * 0.5;
      applyScrub(scrubT, cfg, hand, backdrop, particles, sway, pokeGlow);
    },
    teardown() {
      ctx = undefined;
    },
  };
}