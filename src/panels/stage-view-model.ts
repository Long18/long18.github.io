import { translate } from '../i18n/messages';
import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { newestFirst } from '../engine/stages/explore/explore-order';
import { playerData } from '../engine/stages/player/player-data';
import { shippedProjects } from '../engine/stages/shipped/shipped-projects';
import { stageDataStack } from '../engine/stages/stage-data';
import { timelineData } from '../engine/stages/timeline/timeline-snapshot-data';
import { activeYear } from '../engine/stages/timeline/timeline-vars';
import type { ScheduledBeat } from './beat-schedule';
import { STAGE_BEATS } from './stage-text-beats';

export type StageKind = 'player' | 'shipped' | 'stack' | 'timeline' | 'explore';

export type StageCounter = { label: string; value: string };

export type ExploreTile = { slug: string; title: string; label: string };

export type BeatItem = ScheduledBeat & { text: string };

export type StageView = {
  kind: StageKind;
  title: string;
  kicker: string;
  counter: StageCounter | null;
  beats: BeatItem[];
  allLabel: string;
  /** Shipped: the button that opens the projects page. */
  allProjects: string;
  tiles: ExploreTile[];
};

const CONTENT_ID: Record<string, StageKind> = {
  '1': 'player',
  '2': 'shipped',
  '3': 'stack',
  '4': 'timeline',
  '5': 'explore',
};

function counterFor(
  kind: StageKind,
  snapshot: ContentSnapshot,
  label: string,
  t: number,
): StageCounter | null {
  if (!label) return null;
  if (kind === 'player') return { label, value: String(playerData(snapshot, new Date()).years) };
  if (kind === 'shipped') return { label, value: String(shippedProjects(snapshot).length) };
  if (kind === 'stack') return { label, value: String(stageDataStack(snapshot).coins.length) };
  if (kind === 'timeline') {
    const year = activeYear(timelineData(snapshot).years, t);
    return year === null ? null : { label, value: String(year) };
  }
  return null;
}

export function stageView(snapshot: ContentSnapshot, segmentId: string, localProgress: number): StageView {
  const kind = CONTENT_ID[segmentId] ?? 'player';
  const copy = stageCopy(snapshot, snapshot.locale, kind);
  const beats = (STAGE_BEATS[kind] ?? []).flatMap((beat) => {
    const text = copy[beat.field];
    return text ? [{ id: `${kind}:${beat.field}`, start: beat.start, end: beat.end, slot: beat.slot, text }] : [];
  });
  return {
    kind,
    title: copy['headline'] ?? '',
    kicker: copy['subtitle'] ?? '',
    counter: counterFor(kind, snapshot, copy['game-label'] ?? '', localProgress),
    beats,
    allLabel: copy['first-chip'] ?? '',
    allProjects: copy['all-projects'] || translate(snapshot.locale, 'shipped.allProjects'),
    tiles:
      kind === 'explore'
        ? newestFirst(snapshot.projects.filter((project) => project.published)).map((project) => ({
              slug: project.slug,
              title: project.title,
              label: snapshot.categories.find((category) => category.id === project.category_id)?.label ?? '',
            }))
        : [],
  };
}
