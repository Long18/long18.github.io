import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { getTimelineConfig, type TimelineConfig } from './timeline-config';
import { buildCloudsAtlasSubject } from './subjects/clouds-atlas-subject';
import { buildCloudsSubject, type CloudsSubject } from './subjects/clouds-subject';
import { buildMapSubject, type MapSubject } from './subjects/map-subject';
import { buildTownMapSubject } from './subjects/town-map-subject';

export type TimelineViewData = {
  entryCount: number;
};

const defaultData: TimelineViewData = { entryCount: 4 };

function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

function flightBlend(progress: number, flyEnd: number): number {
  const t = Math.min(progress / flyEnd, 1);
  return t + (smoothstep(t) - t) * 0.5;
}

function thinEnvelope(progress: number, from: number, to: number): number {
  return (1 - beatWindow(progress, from, to)) ** 1.3;
}

export type TimelineStageView = StageView<StageContext> & {
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
  consumePlaceScroll: () => number | null;
};

export function createTimelineView(data?: TimelineViewData): TimelineStageView {
  let ctx: StageContext | null = null;
  let config: TimelineConfig;
  let map: MapSubject | null = null;
  let clouds: CloudsSubject | null = null;
  let progress = 0;
  let time = 0;
  let drift = 0;
  let intro = 0;
  let trackerBound = false;
  let placeScroll: number | null = null;
  const entryCount = data?.entryCount ?? defaultData.entryCount;

  const applyScrub = (): void => {
    if (!ctx || !map || !clouds) return;

    const { beats } = config;
    const flight = flightBlend(progress, beats.cloudFly.to);
    const thin = thinEnvelope(progress, beats.cloudThin.from, beats.cloudThin.to);
    const mapBeat = beatWindow(progress, beats.mapFadeIn.from, beats.mapFadeIn.to);
    const effectiveIntro =
      ctx.reducedMotion || progress >= 0.12 ? 1 : Math.min(intro, progress / 0.12);

    map.pose({
      flight,
      mapFade: mapBeat,
      intro: effectiveIntro,
      camera: ctx.camera,
    });
    clouds.pose({
      flight,
      thin,
      time,
      drift,
      reducedMotion: ctx.reducedMotion,
      camera: ctx.camera,
    });
  };

  return {
    pickables() {
      return map?.pickables() ?? [];
    },
    poke(id) {
      const match = /^place-(\d+)$/.exec(id);
      if (!match || !map) return;
      const index = Number(match[1]);
      map.pokeBump(index);
      placeScroll = index;
      applyScrub();
    },
    consumePlaceScroll() {
      const next = placeScroll;
      placeScroll = null;
      return next;
    },
    async build(stageCtx, signal) {
      ctx = stageCtx;
      config = getTimelineConfig(stageCtx.tier);
      config = { ...config, entryCount };
      trackerBound = true;

      const showLandmarks = stageCtx.tier !== 'low';
      if (stageCtx.assets) {
        try {
          map = await buildTownMapSubject(stageCtx, config, showLandmarks);
        } catch (error) {
          if (signal.aborted) throw error;
          map = buildMapSubject(stageCtx, config, showLandmarks);
        }
        try {
          clouds = await buildCloudsAtlasSubject(stageCtx, config);
        } catch (error) {
          if (signal.aborted) throw error;
          clouds = buildCloudsSubject(stageCtx, config);
        }
      } else {
        map = buildMapSubject(stageCtx, config, showLandmarks);
        clouds = buildCloudsSubject(stageCtx, config);
      }

      stageCtx.root.add(map.group, clouds.group);
    },

    enter() {
      progress = 0;
      time = 0;
      drift = 0;
      intro = 0;
      applyScrub();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      applyScrub();
    },

    update(dt, speed) {
      if (!ctx || dt <= 0) return;
      if (!ctx.reducedMotion) {
        time += dt;
        drift += dt * (1.2 + 6 * speed);
        intro = Math.min(intro + dt / config.map.introS, 1);
      }
      applyScrub();
    },

    teardown() {
      if (trackerBound && ctx) {
        ctx.tracker.release();
        trackerBound = false;
      }
      map = null;
      clouds = null;
      ctx = null;
    },
  };
}