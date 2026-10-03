import { Group } from 'three';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { stackTestCoins, type StackCoinSkill } from './stack-data';
import { getStackConfig } from './stack-config';
import { installStackCoinPickHover } from './stack-coin-pick-hover';
import { onStackHover } from './stack-hover-events';
import { applyStackScrub } from './stack-view-scrub';
import { buildCodeSheetsSubject } from './subjects/code-sheets-subject';
import { buildCoinRingSubject } from './subjects/coin-ring-subject';
import { buildEmbersSubject } from './subjects/embers-subject';
import { buildTunnelBackdropModelSubject } from './subjects/tunnel-backdrop-model-subject';
import { buildTunnelBackdropSubject } from './subjects/tunnel-backdrop-subject';
import { buildTunnelRingsSubject } from './subjects/tunnel-rings-subject';
import { buildWorkshopSubject } from './subjects/workshop-subject';
import { loadStackWorkshopSubject } from './stack-view-workshop';
import { clearStackRoot } from './clear-stack-root';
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
  let hoverPick: ReturnType<typeof installStackCoinPickHover> | null = null;
  let stopHoverListen: (() => void) | null = null;

  const content = { current: null as Group | null };
  const backdrop = { current: null as ReturnType<typeof buildTunnelBackdropSubject> | null };
  const workshop = { current: null as ReturnType<typeof buildWorkshopSubject> | null };
  const coins = { current: null as ReturnType<typeof buildCoinRingSubject> | null };
  const rings = { current: null as ReturnType<typeof buildTunnelRingsSubject> | null };
  const sheets = { current: null as ReturnType<typeof buildCodeSheetsSubject> | null };
  const embers = { current: null as ReturnType<typeof buildEmbersSubject> | null };

  const scrubSubjects = () => ({
    ctx: ctx!,
    config,
    progress,
    time,
    travel,
    scrollSpeed,
    holdAmount,
    content: content.current,
    backdrop: backdrop.current,
    workshop: workshop.current,
    coins: coins.current,
    rings: rings.current,
    sheets: sheets.current,
    embers: embers.current,
  });

  const applyScrub = (): void => {
    if (!ctx || !workshop.current || !coins.current) return;
    applyStackScrub(scrubSubjects());
  };

  let lookAmount = 0;

  const view: StackView = {
    subject() {
      return workshop.current ? [workshop.current.group] : [];
    },
    pickables() {
      const coinPicks = coins.current?.pickables() ?? [];
      if (coinPicks.length === 0 && workshop.current) return [workshop.current.group];
      const list = [...coinPicks];
      if (workshop.current?.pickTarget) list.push(workshop.current.pickTarget);
      return list;
    },
    poke(id) {
      if (id === 'workshop-forge') coins.current?.pokeWave();
      else coins.current?.pokeFlip(id);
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
        workshop.current = await loadStackWorkshopSubject(stageCtx, config, signal);
      } else {
        backdrop.current = buildTunnelBackdropSubject(stageCtx);
        workshop.current = buildWorkshopSubject(stageCtx, config);
      }

      coins.current = buildCoinRingSubject(stageCtx, config, data.coins);
      rings.current = buildTunnelRingsSubject(stageCtx, config);
      sheets.current = buildCodeSheetsSubject(stageCtx, config);
      embers.current = buildEmbersSubject(stageCtx, config);

      content.current = new Group();
      content.current.add(workshop.current.group, coins.current.group);
      stageCtx.root.add(
        backdrop.current.group,
        rings.current.group,
        sheets.current.group,
        embers.current.group,
        content.current,
      );

      stopHoverListen = onStackHover((skillId) => {
        coins.current?.setHoverSkillId(skillId);
        applyScrub();
      });
      hoverPick = installStackCoinPickHover(() => view.pickables());
      applyScrub();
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
      if (!ctx.reducedMotion) time += dt;
      travel +=
        dt * config.tunnel.baseSpeed * (1 + 3 * speed) * (1 + 2 * holdAmount);
      hoverPick?.sync(ctx.camera);
      applyScrub();
    },

    hold(p) {
      holdAmount = Math.min(Math.max(p, 0), 1);
      lookAmount = holdAmount;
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
      stopHoverListen?.();
      stopHoverListen = null;
      hoverPick?.dispose();
      hoverPick = null;
      if (trackerBound && ctx) {
        clearStackRoot(ctx);
        trackerBound = false;
      }
      content.current = null;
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