import { STAGES } from '../content/stages';

export type PanelAnchor =
  | 'top-left'
  | 'bottom-left'
  | 'bottom-right'
  | 'top-right';

export type PanelBeatKind =
  | 'headline'
  | 'subtitle'
  | 'profile-card'
  | 'shipped-card'
  | 'stack-card'
  | 'timeline-list'
  | 'explore-intro';

export type StageTextBeat = {
  kind: PanelBeatKind;
  start: number;
  end: number;
  anchor: PanelAnchor;
  slot?: number;
};

const BEATS_BY_STAGE: Record<string, StageTextBeat[]> = {
  'press-start': [
    { kind: 'headline', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'subtitle', start: 0, end: 1, anchor: 'top-left' },
  ],
  player: [
    { kind: 'headline', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'subtitle', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'profile-card', start: 0.3, end: 1, anchor: 'bottom-left' },
  ],
  shipped: [
    { kind: 'headline', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'subtitle', start: 0, end: 1, anchor: 'top-left' },
    {
      kind: 'shipped-card',
      start: 0.15,
      end: 0.38,
      anchor: 'bottom-right',
      slot: 0,
    },
    {
      kind: 'shipped-card',
      start: 0.38,
      end: 0.62,
      anchor: 'bottom-right',
      slot: 1,
    },
    {
      kind: 'shipped-card',
      start: 0.62,
      end: 1,
      anchor: 'bottom-right',
      slot: 2,
    },
  ],
  stack: [
    { kind: 'headline', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'subtitle', start: 0, end: 1, anchor: 'top-left' },
    { kind: 'stack-card', start: 0.2, end: 1, anchor: 'bottom-left' },
  ],
  timeline: [
    { kind: 'headline', start: 0.1, end: 1, anchor: 'top-left' },
    { kind: 'subtitle', start: 0.1, end: 1, anchor: 'top-left' },
    { kind: 'timeline-list', start: 0.1, end: 0.93, anchor: 'bottom-left' },
  ],
  explore: [
    { kind: 'headline', start: 0, end: 1, anchor: 'top-right' },
    { kind: 'subtitle', start: 0, end: 1, anchor: 'top-right' },
    { kind: 'explore-intro', start: 0, end: 1, anchor: 'bottom-left' },
  ],
};

export const STAGE_TEXT_BEATS: Record<string, StageTextBeat[]> = Object.fromEntries(
  STAGES.map((stage) => [stage.id, BEATS_BY_STAGE[stage.id] ?? []]),
);

export function beatsForStage(stageId: string): StageTextBeat[] {
  return STAGE_TEXT_BEATS[stageId] ?? [];
}