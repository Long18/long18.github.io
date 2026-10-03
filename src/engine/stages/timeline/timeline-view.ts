import type { Scene } from 'three';

import type { StageContext } from '../stage-context';
import type { StageCamera, StageView } from '../stage-view';
import { buildCloudsAtlasSubject } from './subjects/clouds-atlas-subject';
import { buildCloudsSubject, type CloudsSubject } from './subjects/clouds-subject';
import { buildMapSubject, type MapSubject } from './subjects/map-subject';
import { buildTownMapSubject } from './subjects/town-map-subject';
import { buildYearsSubject, type YearsSubject } from './subjects/years-subject';
import {
  clearTimelineFrontRegistry,
  mountTimelineYearsFront,
  registerTimelineYears,
} from './timeline-front';
import { getTimelineConfig, type TimelineConfig } from './timeline-config';
import { applyTimelineScrub } from './timeline-scrub';

export type TimelineViewData = {
  entryCount: number;
  entryYears?: string[];
};

const defaultData: TimelineViewData = { entryCount: 4 };

export type TimelineStageView = StageView<StageContext> & {
  readonly look: number;
  readonly camera: StageCamera;
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
  consumePlaceScroll: () => number | null;
  mountFront: (frontScene: Scene) => void;
};

export function createTimelineView(data?: TimelineViewData): TimelineStageView {
  let ctx: StageContext | null = null;
  let config: TimelineConfig = getTimelineConfig('high');
  let map: MapSubject | null = null;
  let clouds: CloudsSubject | null = null;
  let years: YearsSubject | null = null;
  let progress = 0;
  let time = 0;
  let drift = 0;
  let intro = 0;
  let trackerBound = false;
  let placeScroll: number | null = null;
  let lastDt = 0;
  const entryCount = data?.entryCount ?? defaultData.entryCount;
  const entryYears = data?.entryYears ?? [];

  const repose = (): void => {
    if (!ctx || !map || !clouds) return;
    applyTimelineScrub({
      ctx,
      config,
      map,
      clouds,
      years,
      progress,
      time,
      drift,
      intro,
      entryCount,
      lastDt,
    });
  };

  const view: TimelineStageView = {
    pickables() {
      return map?.pickables() ?? [];
    },
    poke(id) {
      const match = /^place-(\d+)$/.exec(id);
      if (!match || !map) return;
      map.pokeBump(Number(match[1]));
      placeScroll = Number(match[1]);
      repose();
    },
    consumePlaceScroll() {
      const next = placeScroll;
      placeScroll = null;
      return next;
    },
    get look() {
      return 0;
    },
    get camera(): StageCamera {
      return {
        path: config.camera.keyframes,
        designAspect: config.camera.designAspect,
        designFov: config.camera.designFov,
        frameSubject: false,
      };
    },
    mountFront(frontScene) {
      if (!ctx || !years) return;
      mountTimelineYearsFront(frontScene, ctx.root);
    },

    async build(stageCtx, signal) {
      ctx = stageCtx;
      config = { ...getTimelineConfig(stageCtx.tier), entryCount };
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
      const labels: string[] = [];
      for (let i = 0; i < entryCount; i += 1) labels.push(entryYears[i] ?? '');
      years = buildYearsSubject(stageCtx, config, labels);
      registerTimelineYears(years.group);
      stageCtx.root.add(map.group, clouds.group);
    },

    enter() {
      progress = 0;
      time = 0;
      drift = 0;
      intro = 0;
      lastDt = 0;
      repose();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      lastDt = 0;
      repose();
    },

    update(dt, speed) {
      if (!ctx || dt <= 0) return;
      lastDt = dt;
      if (!ctx.reducedMotion) {
        time += dt;
        drift += dt * (1.2 + 6 * speed);
        intro = Math.min(intro + dt / config.map.introS, 1);
      }
      repose();
    },

    teardown() {
      if (trackerBound && ctx) {
        ctx.tracker.release();
        trackerBound = false;
      }
      clearTimelineFrontRegistry();
      map = null;
      clouds = null;
      years = null;
      ctx = null;
    },
  };

  return view;
}