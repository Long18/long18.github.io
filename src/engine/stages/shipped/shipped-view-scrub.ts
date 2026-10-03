import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { ShippedConfig } from './shipped-config';
import { featuredIndex, scrollEased } from './shipped-motion';
import type { buildShippedBackdropSubject } from './subjects/backdrop-subject';
import type { buildDustSubject } from './subjects/dust-subject';
import type { buildPaneSubject } from './subjects/pane-subject';
import type { buildRaysSubject } from './subjects/rays-subject';

export type ShippedScrubSubjects = {
  ctx: StageContext;
  config: ShippedConfig;
  progress: number;
  time: number;
  scrollSpeed: number;
  holdSmoothed: number;
  lastDt: number;
  backdrop: ReturnType<typeof buildShippedBackdropSubject> | null;
  panes: ReturnType<typeof buildPaneSubject> | null;
  dust: ReturnType<typeof buildDustSubject> | null;
  rays: ReturnType<typeof buildRaysSubject> | null;
};

export function applyShippedScrub(subjects: ShippedScrubSubjects): void {
  const { ctx, config, progress, time, scrollSpeed, holdSmoothed, lastDt, backdrop, panes, dust, rays } =
    subjects;
  if (!backdrop || !panes || !dust || !rays) return;

  const arrival = beatWindow(progress, config.beats.arrival.from, config.beats.arrival.to);
  const rayStrength =
    config.rays.maxStrength * beatWindow(progress, config.beats.rays.from, config.beats.rays.to);
  const eased = scrollEased(progress);
  const current = featuredIndex(progress, config.beats.featuredThirds);
  const narrow = Math.min(Math.max((ctx.camera.aspect - 0.7) / 0.6, 0), 1);

  backdrop.pose({ reveal: arrival });
  const tan = Math.tan((ctx.camera.fov * Math.PI) / 360);
  const zCam = config.panes.zCamera;
  const viewH = 2 * zCam * tan;
  const viewW = viewH * ctx.camera.aspect;

  panes.pose({
    scrollEased: eased,
    currentFeatured: current,
    held: holdSmoothed,
    energy: scrollSpeed,
    time,
    dt: lastDt,
    reducedMotion: ctx.reducedMotion,
    narrowFactor: narrow,
  });
  dust.pose({
    visible: Math.max(arrival, 0.3),
    time,
    speed: scrollSpeed,
    extent: [viewW, viewH],
  });
  rays.pose({ strength: rayStrength });
}