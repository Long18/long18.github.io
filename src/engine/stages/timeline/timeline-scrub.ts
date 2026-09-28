import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { CloudsSubject } from './subjects/clouds-subject';
import type { MapSubject } from './subjects/map-subject';
import type { YearsSubject } from './subjects/years-subject';
import type { TimelineConfig } from './timeline-config';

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

export function activeEntryIndex(
  progress: number,
  entryCount: number,
  beats: TimelineConfig['beats'],
): number {
  if (entryCount <= 1) return 0;
  const u = beatWindow(progress, beats.entryFrom, beats.entryTo);
  return Math.round(u * (entryCount - 1));
}

export type TimelineScrubParams = {
  ctx: StageContext;
  config: TimelineConfig;
  map: MapSubject;
  clouds: CloudsSubject;
  years: YearsSubject | null;
  progress: number;
  time: number;
  drift: number;
  intro: number;
  entryCount: number;
  lastDt: number;
};

export function applyTimelineScrub(params: TimelineScrubParams): void {
  const { ctx, config, map, clouds, years, progress, time, drift, intro, entryCount, lastDt } =
    params;
  const { beats } = config;
  const flight = flightBlend(progress, beats.cloudFly.to);
  const thin = thinEnvelope(progress, beats.cloudThin.from, beats.cloudThin.to);
  const mapBeat = beatWindow(progress, beats.mapFadeIn.from, beats.mapFadeIn.to);
  const effectiveIntro =
    ctx.reducedMotion || progress >= 0.12 ? 1 : Math.min(intro, progress / 0.12);

  map.pose({ flight, mapFade: mapBeat, intro: effectiveIntro, camera: ctx.camera });
  clouds.pose({
    flight,
    thin,
    time,
    drift,
    reducedMotion: ctx.reducedMotion,
    camera: ctx.camera,
  });
  years?.pose({
    progress,
    entryIndex: activeEntryIndex(progress, entryCount, beats),
    hideYears: progress >= beats.yearsHide,
    dt: lastDt,
    reducedMotion: ctx.reducedMotion,
    camera: ctx.camera,
  });
}