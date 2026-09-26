import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { stackTestCoins, type StackCoinSkill } from './stack-data';
import { getStackConfig } from './stack-config';
import { buildCodeSheetsSubject } from './subjects/code-sheets-subject';
import { buildCoinRingSubject } from './subjects/coin-ring-subject';
import { buildEmbersSubject } from './subjects/embers-subject';
import { buildTunnelBackdropModelSubject } from './subjects/tunnel-backdrop-model-subject';
import { buildTunnelBackdropSubject } from './subjects/tunnel-backdrop-subject';
import { buildTunnelRingsSubject } from './subjects/tunnel-rings-subject';
import { buildWorkshopModelSubject } from './subjects/workshop-model-subject';
import { buildWorkshopSubject } from './subjects/workshop-subject';

function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

export type StackViewData = {
  coins: StackCoinSkill[];
};

export type StackView = StageView<StageContext> & {
  camera: ReturnType<typeof getStackConfig>['camera'];
  look: number;
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};

export function createStackView(data: StackViewData = { coins: stackTestCoins }): StackView {
  let ctx: StageContext | null = null;
  let config = getStackConfig('high');
  let progress = 0;
  let time = 0;
  let travel = 0;
  let scrollSpeed = 0;
  let holdAmount = 0;
  let trackerBound = false;

  const backdrop = { current: null as ReturnType<typeof buildTunnelBackdropSubject> | null };
  const workshop = { current: null as ReturnType<typeof buildWorkshopSubject> | null };
  const coins = { current: null as ReturnType<typeof buildCoinRingSubject> | null };
  const rings = { current: null as ReturnType<typeof buildTunnelRingsSubject> | null };
  const sheets = { current: null as ReturnType<typeof buildCodeSheetsSubject> | null };
  const embers = { current: null as ReturnType<typeof buildEmbersSubject> | null };

  const applyScrub = (): void => {
    if (!ctx || !workshop.current || !coins.current) return;
    const tuck = beatWindow(progress, config.beats.orbitTuck.from, config.beats.orbitTuck.to);
    const wide = smoothstep((ctx.camera.aspect - 1) / 0.4);
    const unit = 1;
    const orbitTurn = progress * Math.PI * 2 + (ctx.reducedMotion ? 0 : time * 0.25);
    const emberEntry = beatWindow(progress, 0, 0.08);
    const emberFade = beatWindow(progress, config.beats.embersFade.from, config.beats.embersFade.to);

    backdrop.current?.pose({
      progress,
      dim: config.beats.backdropDim,
      hold: holdAmount,
      flight: 0,
    });
    workshop.current.pose({ wideShiftX: 0.32 * wide, unit });
    coins.current.pose({
      progress,
      coinWindow: config.beats.coins,
      orbitTurn,
      tuck,
      unit,
    });
    rings.current?.pose({ progress, travel, hold: holdAmount, flight: 0, backdropDim: config.beats.backdropDim });
    sheets.current?.pose({ progress, travel, time });
    embers.current?.pose({
      entry: emberEntry,
      fade: emberFade,
      driftPhase: ctx.reducedMotion ? 0 : time + scrollSpeed * 0.25,
    });
  };

  let lookAmount = 0;

  const view: StackView = {
    pickables() {
      return coins.current?.pickables() ?? [];
    },
    poke(id) {
      coins.current?.pokeFlip(id);
      applyScrub();
    },
    get look() {
      return lookAmount;
    },
    camera: config.camera,

    async build(stageCtx, signal) {
      ctx = stageCtx;
      config = getStackConfig(stageCtx.tier);
      view.camera = config.camera;
      trackerBound = true;

      if (stageCtx.assets) {
        try {
          backdrop.current = await buildTunnelBackdropModelSubject(stageCtx);
        } catch (error) {
          if (signal.aborted) throw error;
          backdrop.current = buildTunnelBackdropSubject(stageCtx);
        }
        try {
          workshop.current = await buildWorkshopModelSubject(stageCtx, config);
        } catch (error) {
          if (signal.aborted) throw error;
          workshop.current = buildWorkshopSubject(stageCtx, config);
        }
      } else {
        backdrop.current = buildTunnelBackdropSubject(stageCtx);
        workshop.current = buildWorkshopSubject(stageCtx, config);
      }

      coins.current = buildCoinRingSubject(stageCtx, config, data.coins);
      rings.current = buildTunnelRingsSubject(stageCtx, config);
      sheets.current = buildCodeSheetsSubject(stageCtx, config);
      embers.current = buildEmbersSubject(stageCtx, config);

      stageCtx.root.add(
        backdrop.current.group,
        rings.current.group,
        sheets.current.group,
        embers.current.group,
        workshop.current.group,
        coins.current.group,
      );
    },

    enter() {
      progress = 0;
      time = 0;
      travel = 0;
      holdAmount = 0;
      lookAmount = 0;
      applyScrub();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      applyScrub();
    },

    update(dt, speed) {
      if (!ctx || dt <= 0) return;
      scrollSpeed = speed;
      if (ctx.reducedMotion) return;
      time += dt;
      const speedMul =
        config.tunnel.baseSpeed * (1 + 3 * speed) * (1 + 2 * holdAmount);
      travel += dt * speedMul;
      applyScrub();
    },

    hold(p) {
      holdAmount = Math.min(Math.max(p, 0), 1);
      applyScrub();
    },

    holdCancel() {
      holdAmount = 0;
      lookAmount = 0;
      applyScrub();
    },

    holdLook(p) {
      lookAmount = Math.min(Math.max(p, 0), 1);
    },

    teardown() {
      if (trackerBound && ctx) {
        ctx.tracker.release();
        trackerBound = false;
      }
      backdrop.current = null;
      workshop.current = null;
      coins.current = null;
      rings.current = null;
      sheets.current = null;
      embers.current = null;
      ctx = null;
    },
  };

  return view;
}