import type { StageRef } from '../../../content/stage-copy';
import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { featuredIndex, scrollEased } from './shipped-motion';
import { getShippedConfig, type ShippedCamera, type ShippedConfig } from './shipped-config';
import { buildShippedBackdropArtSubject } from './subjects/backdrop-art-subject';
import { buildShippedBackdropSubject } from './subjects/backdrop-subject';
import { buildDustSubject } from './subjects/dust-subject';
import { buildPaneArtSubject } from './subjects/pane-art-subject';
import { buildPaneSubject } from './subjects/pane-subject';
import { buildRaysSubject } from './subjects/rays-subject';

export type ShippedViewData = {
  featuredRefs?: StageRef[];
};

const DEFAULT_PANE_COLORS = ['#3d4f6f', '#4a6b7c', '#5c4a7a'];

function paneColorsFromData(data: ShippedViewData | undefined, palette: StageContext['palette']): string[] {
  if (!data?.featuredRefs?.length) return DEFAULT_PANE_COLORS;
  return data.featuredRefs.map((_, i) =>
    [palette.inkRaised, palette.signal, palette.accent][i] ?? palette.inkRaised,
  );
}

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
    if (!ctx || !backdrop.current || !panes.current || !dust.current || !rays.current) return;

    const arrival = beatWindow(progress, config.beats.arrival.from, config.beats.arrival.to);
    const rayStrength =
      config.rays.maxStrength *
      beatWindow(progress, config.beats.rays.from, config.beats.rays.to);
    const eased = scrollEased(progress);
    const current = featuredIndex(progress, config.beats.featuredThirds);
    const narrow = Math.min(Math.max((ctx.camera.aspect - 0.7) / 0.6, 0), 1);

    backdrop.current.pose({ reveal: arrival });
    const tan = Math.tan((ctx.camera.fov * Math.PI) / 360);
    const zCam = config.panes.zCamera;
    const viewH = 2 * zCam * tan;
    const viewW = viewH * ctx.camera.aspect;

    panes.current.pose({
      scrollEased: eased,
      currentFeatured: current,
      held: holdSmoothed,
      energy: scrollSpeed,
      time,
      dt: lastDt,
      reducedMotion: ctx.reducedMotion,
      narrowFactor: narrow,
    });
    dust.current.pose({
      visible: Math.max(arrival, 0.3),
      time,
      speed: scrollSpeed,
      extent: [viewW, viewH],
    });
    rays.current.pose({ strength: rayStrength });
  };

  const view: ShippedStageView = {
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
    const colors = paneColorsFromData(data, stageCtx.palette);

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