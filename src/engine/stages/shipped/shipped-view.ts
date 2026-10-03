import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { getShippedConfig, type ShippedCamera, type ShippedConfig } from './shipped-config';
import type { ShippedViewData } from './shipped-view-data';
import { paneColorsFromShippedData } from './shipped-view-data';
import { applyShippedScrub } from './shipped-view-scrub';
import { buildShippedBackdropArtSubject } from './subjects/backdrop-art-subject';
import { buildShippedBackdropSubject } from './subjects/backdrop-subject';
import { buildDustSubject } from './subjects/dust-subject';
import { buildPaneArtSubject } from './subjects/pane-art-subject';
import { buildPaneSubject } from './subjects/pane-subject';
import { buildRaysSubject } from './subjects/rays-subject';

export type { ShippedViewData } from './shipped-view-data';

export type ShippedStageView = StageView<StageContext> & {
  readonly look: number;
  readonly camera: ShippedCamera;
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};

export function createShippedView(data?: ShippedViewData): ShippedStageView {
  let ctx: StageContext | null = null;
  let config: ShippedConfig = getShippedConfig('high');
  let progress = 0;
  let time = 0;
  let scrollSpeed = 0;
  let holdTarget = 0;
  let holdSmoothed = 0;
  let lookAmount = 0;
  let lastDt = 0;
  let trackerBound = false;

  const backdrop = { current: null as ReturnType<typeof buildShippedBackdropSubject> | null };
  const panes = { current: null as ReturnType<typeof buildPaneSubject> | null };
  const dust = { current: null as ReturnType<typeof buildDustSubject> | null };
  const rays = { current: null as ReturnType<typeof buildRaysSubject> | null };

  const applyScrub = (): void => {
    if (!ctx) return;
    applyShippedScrub({
      ctx,
      config,
      progress,
      time,
      scrollSpeed,
      holdSmoothed,
      lastDt,
      backdrop: backdrop.current,
      panes: panes.current,
      dust: dust.current,
      rays: rays.current,
    });
  };

  const view: ShippedStageView = {
    subject() {
      const hero = panes.current?.heroMesh();
      return hero ?? [];
    },
    pickables() {
      return panes.current?.pickables() ?? [];
    },
    poke(id) {
      const match = /^pane-(\d+)$/.exec(id);
      if (!match || !panes.current) return;
      panes.current.pokeFlip(Number(match[1]));
      applyScrub();
    },
    get look() {
      return lookAmount;
    },
    get camera() {
      return config.camera;
    },
    async build(stageCtx, signal) {
      ctx = stageCtx;
      config = getShippedConfig(stageCtx.tier);
      trackerBound = true;
      const colors = paneColorsFromShippedData(data, stageCtx.palette);

      if (stageCtx.assets) {
        try {
          backdrop.current = await buildShippedBackdropArtSubject(stageCtx);
        } catch (error) {
          if (signal.aborted) throw error;
          backdrop.current = buildShippedBackdropSubject(stageCtx);
        }
        try {
          panes.current = await buildPaneArtSubject(stageCtx, config, colors);
        } catch (error) {
          if (signal.aborted) throw error;
          panes.current = buildPaneSubject(stageCtx, config, colors);
        }
      } else {
        backdrop.current = buildShippedBackdropSubject(stageCtx);
        panes.current = buildPaneSubject(stageCtx, config, colors);
      }

      dust.current = buildDustSubject(stageCtx, config);
      rays.current = buildRaysSubject(stageCtx);

      stageCtx.root.add(
        backdrop.current.group,
        rays.current.group,
        dust.current.group,
        panes.current.group,
      );
    },

    enter() {
      progress = 0;
      time = 0;
      holdSmoothed = 0;
      holdTarget = 0;
      lookAmount = 0;
      applyScrub();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      applyScrub();
    },

    update(dt, speed) {
      if (!ctx) return;
      lastDt = dt;
      const k = dt > 0 ? 1 - Math.exp(-dt / 0.2) : 1;
      holdSmoothed += (holdTarget - holdSmoothed) * k;
      if (dt > 0 && !ctx.reducedMotion) {
        time += dt;
      }
      scrollSpeed = speed;
      applyScrub();
      lastDt = 0;
    },

    hold(p) {
      holdTarget = Math.min(Math.max(p, 0), 1);
      lookAmount = holdTarget;
      if (ctx?.reducedMotion) {
        holdSmoothed = holdTarget;
        applyScrub();
      }
    },

    holdCancel() {
      holdTarget = 0;
      lookAmount = 0;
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
      panes.current = null;
      dust.current = null;
      rays.current = null;
      ctx = null;
    },
  };

  return view;
}