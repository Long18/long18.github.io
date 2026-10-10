import { stageCopy, stageRefs } from '../content/stage-copy';
import type { ContentSnapshot, ResolvedProject } from '../content/snapshot/snapshot-types';
import { timelineData } from '../engine/stages/timeline/timeline-snapshot-data';
import { timelineCurrentRows } from './timeline-current-rows';
import { shippedCardIndex, steppedIndex } from '../engine/stages/beat-window';

export type StageCard = {
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  action: string;
};

export type TimelineEntry = {
  when: string;
  title: string;
  detail: string;
  current: boolean;
};

export type ExploreTile = {
  slug: string;
  title: string;
  label: string;
};

export type StageView =
  | { kind: 'player'; headline: string; subtitle: string; card: StageCard }
  | { kind: 'shipped'; headline: string; subtitle: string; card: StageCard }
  | { kind: 'stack'; headline: string; subtitle: string; eyebrow: string; title: string; text: string; chips: string[] }
  | { kind: 'timeline'; headline: string; subtitle: string; entries: TimelineEntry[] }
  | { kind: 'explore'; headline: string; subtitle: string; allLabel: string; tiles: ExploreTile[] };

const CONTENT_ID: Record<string, string> = {
  '1': 'player',
  '2': 'shipped',
  '3': 'stack',
  '4': 'timeline',
  '5': 'explore',
};

function text(copy: Record<string, string>, key: string): string {
  return copy[key] ?? '';
}

function projectFor(snapshot: ContentSnapshot, id: string | undefined): ResolvedProject | undefined {
  return snapshot.projects.find((project) => project.id === id && project.published);
}

function shippedCard(snapshot: ContentSnapshot, copy: Record<string, string>, t: number): StageCard {
  const index = shippedCardIndex(t);
  const refs = stageRefs(snapshot, 'shipped', 'featured');
  const project = projectFor(snapshot, refs[index]?.ref_id);
  const n = index + 1;
  return {
    eyebrow: text(copy, 'eyebrow').replace('N', String(n)),
    title: project?.title || text(copy, `card-${n}-title`),
    text: project?.summary || text(copy, `card-${n}-summary`),
    href: project ? `/projects/${project.slug}/` : '/projects/',
    action: text(copy, 'action'),
  };
}

function timelineEntries(snapshot: ContentSnapshot, copy: Record<string, string>, t: number): TimelineEntry[] {
  const refs = stageRefs(snapshot, 'timeline', 'entries');
  const linked = refs
    .map((ref) => snapshot.experience.find((row) => row.id === ref.ref_id))
    .filter((row) => row !== undefined);
  const rows = linked.length > 0 ? linked : snapshot.experience;
  const fromRows = rows.map((row) => ({
    when: `${row.started_on.slice(0, 4)} – ${row.ended_on ? row.ended_on.slice(0, 4) : 'now'}`,
    title: `${row.company} · ${row.role}`,
    detail: row.summary,
  }));
  const fromCopy = Object.entries(copy)
    .filter(([key]) => key !== 'headline' && key !== 'subtitle')
    .map(([key, value]) => {
      const [title, detail = ''] = value.split('. ');
      return { when: key.replace('-', ' – '), title, detail };
    });
  const entries = fromRows.length > 1 ? fromRows : fromCopy.length > 0 ? fromCopy : fromRows;
  if (entries === fromRows) {
    const marks = timelineCurrentRows(rows.map((row) => Number(row.started_on.slice(0, 4))), timelineData(snapshot).years, t);
    return entries.map((entry, index) => ({ ...entry, current: marks[index]! }));
  }
  const current = steppedIndex(t, entries.length);
  return entries.map((entry, index) => ({ ...entry, current: index === current }));
}

export function stageView(
  snapshot: ContentSnapshot,
  segmentId: string,
  localProgress: number,
): StageView {
  const id = CONTENT_ID[segmentId] ?? 'player';
  const copy = stageCopy(snapshot, snapshot.locale, id);
  const headline = text(copy, 'headline');
  const subtitle = text(copy, 'subtitle');
  if (id === 'shipped') {
    return { kind: 'shipped', headline, subtitle, card: shippedCard(snapshot, copy, localProgress) };
  }
  if (id === 'stack') {
    const chips = text(copy, 'chips').split(' · ').filter(Boolean);
    const named = snapshot.skills.map((skill) => skill.name);
    return {
      kind: 'stack',
      headline,
      subtitle,
      eyebrow: text(copy, 'card-eyebrow'),
      title: text(copy, 'card-title'),
      text: text(copy, 'card-text'),
      chips: chips.length > 0 ? chips : named,
    };
  }
  if (id === 'timeline') {
    return { kind: 'timeline', headline, subtitle, entries: timelineEntries(snapshot, copy, localProgress) };
  }
  if (id === 'explore') {
    return {
      kind: 'explore',
      headline,
      subtitle,
      allLabel: text(copy, 'first-chip'),
      tiles: snapshot.projects
        .filter((project) => project.published)
        .map((project) => ({
          slug: project.slug,
          title: project.title,
          label: snapshot.categories.find((category) => category.id === project.category_id)?.label ?? '',
        })),
    };
  }
  return {
    kind: 'player',
    headline,
    subtitle,
    card: {
      eyebrow: text(copy, 'card-label'),
      title: snapshot.profile.full_name,
      text: text(copy, 'statement') || snapshot.profile.statement,
      href: '/about/',
      action: '',
    },
  };
}
