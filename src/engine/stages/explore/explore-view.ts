import { neutralGradeLook } from '../../render/grade-config';
import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StageView } from '../stage-view';
import { type ExploreViewData, exploreViewDataDefault } from './explore-data';
import { getExploreConfig, type ExploreCamera, type ExploreConfig } from './explore-config';
import { buildMapSubject, type MapSubject } from './subjects/map-subject';
import { buildTownMapSubject } from './subjects/town-map-subject';
import { buildMarkersSubject, type MarkersSubject } from './subjects/markers-subject';
import { buildPlazaSubject, type PlazaSubject } from './subjects/plaza-subject';
import { buildRimSubject, type RimSubject } from './subjects/rim-subject';
import { createExploreMapStage, type ExploreMapStage } from './explore-map-stage';

function framingScale(progress: number, config: ExploreConfig): number {
  const eased = beatWindow(progress, config.beats.framing.from, config.beats.framing.to);
  const from = config.map.fromStage4Framing;
  return from + (1 - from) * eased;
}

function applyScrub(
  progress: number,
  config: ExploreConfig,
  map: MapSubject,
  markers: MarkersSubject,
  plaza: PlazaSubject,
  rim: RimSubject,
  ctx: StageContext,
  rippleTime: number,
  zoomHalf: number,
  handoffFraming: number,
): void {
  const scrollFraming = framingScale(progress, config);
  const framing = scrollFraming * handoffFraming;
  const rimInset = beatWindow(progress, config.beats.rim.from, config.beats.rim.to);
  const ringOpacity = beatWindow(progress, config.beats.ringFade.from, config.beats.ringFade.to);
  const columnGrow = beatWindow(progress, config.beats.columnGrow.from, config.beats.columnGrow.to);
  const ripplesOn = progress >= config.beats.ripples.from;

  map.pose({ framingScale: framing });
  const vh =
    typeof window !== 'undefined' ? Math.max(window.innerHeight, 1) : 800;
  const perPixel = (2 * zoomHalf) / vh;

  markers.pose({ screenScale: perPixel });
  rim.pose({ inset: rimInset });
  plaza.pose({
    ringOpacity,
    columnGrow,
    ripplePhaseS: ctx.reducedMotion || !ripplesOn ? -1 : rippleTime,
  });
}

export type ExploreStageView = StageView<StageContext> & {
  readonly camera: ExploreCamera;
  pickables: () => import('three').Object3D[];
  poke: (id: string) => void;
};

export function createExploreView(data: ExploreViewData = exploreViewDataDefault): ExploreStageView {
  let ctx: StageContext | null = null;
  let config = getExploreConfig('high');
  let progress = 0;
  let rippleTime = 0;
  let trackerBound = false;

  let map: MapSubject | null = null;
  let markers: MarkersSubject | null = null;
  let plaza: PlazaSubject | null = null;
  let rim: RimSubject | null = null;
  let mapStage: ExploreMapStage | null = null;
  let mapZoomHalf = config.map.viewHalfHeight;
  let entryFramingMul = 1;

  const applyPan = (): void => {
    if (!mapStage || !map || !markers) return;
    const pan = mapStage.panOffset();
    map.group.position.x = pan.x;
    map.group.position.y = pan.y;
  };

  const apply = (): void => {
    if (!ctx || !map || !markers || !plaza || !rim) return;
    applyScrub(progress, config, map, markers, plaza, rim, ctx, rippleTime, mapZoomHalf, entryFramingMul);
    applyPan();
  };

  const view: ExploreStageView = {
    look: neutralGradeLook(),
    subject() {
      if (map) return map.group;
      return ctx ? ctx.root : [];
    },
    pickables() {
      return markers?.pickables() ?? [];
    },
    poke(id) {
      markers?.pokeMarker(id);
      apply();
    },
    get camera() {
      return config.camera;
    },

    async build(stageCtx, signal) {
      ctx = stageCtx;
      config = getExploreConfig(stageCtx.tier);
      trackerBound = true;

      if (stageCtx.assets) {
        try {
          map = await buildTownMapSubject(stageCtx, config);
        } catch (error) {
          if (signal.aborted) throw error;
          map = buildMapSubject(stageCtx, config);
        }
      } else {
        map = buildMapSubject(stageCtx, config);
      }
      markers = buildMarkersSubject(
        stageCtx,
        config,
        data.markers,
        map.width,
        map.height,
      );
      plaza = buildPlazaSubject(stageCtx, config, map.width, map.height);
      rim = buildRimSubject(stageCtx, config);

      map.content.add(markers.group, plaza.group);
      stageCtx.root.add(map.group, rim.group);
    },

    enter() {
      progress = 0;
      rippleTime = 0;
      mapZoomHalf = config.map.viewHalfHeight;
      entryFramingMul = 1;
      if (ctx && map && markers && typeof window !== 'undefined' && !mapStage) {
        mapStage = createExploreMapStage(
          ctx,
          map.width / map.height,
          map.width,
          map.height,
          markers.group,
        );
      }
      mapStage?.enter();
      apply();
    },

    scrub(t) {
      progress = Math.min(Math.max(t, 0), 1);
      apply();
    },

    update(dt) {
      if (!ctx || dt <= 0) return;
      if (mapStage) {
        const stepped = mapStage.update(dt);
        mapZoomHalf = stepped.zoomHalf;
        entryFramingMul = stepped.framingMul;
      }
      if (!ctx.reducedMotion) rippleTime += dt;
      apply();
    },

    teardown() {
      mapStage?.teardown();
      mapStage = null;
      if (trackerBound && ctx) {
        ctx.tracker.release();
        trackerBound = false;
      }
      map = null;
      markers = null;
      plaza = null;
      rim = null;
      ctx = null;
    },
  };
  return view;
}