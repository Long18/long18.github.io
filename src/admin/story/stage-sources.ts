import { storyText } from './story-text';

const t = storyText.stageContent;

type StageSource = {
  badge: string;
  /** Where the stage's records are edited. */
  edits: { label: string; to: string }[];
  /** Rows of this stage are chosen on this screen (Stage 4). */
  chosen?: boolean;
};

const profile: StageSource = {
  badge: t.sources.profile,
  edits: [{ label: t.edit, to: '/admin/about?tab=profile' }],
};

/** What each stage reads from, by stage id. */
export const STAGE_SOURCES: Record<string, StageSource> = {
  'press-start': profile,
  player: profile,
  shipped: { badge: t.sources.featured, edits: [{ label: t.edit, to: '/admin/projects' }] },
  stack: { badge: t.sources.featured, edits: [{ label: t.edit, to: '/admin/about?tab=skills' }] },
  timeline: { badge: t.sources.chosen, edits: [], chosen: true },
  explore: {
    badge: t.sources.every,
    edits: [
      { label: t.editOrder, to: '/admin/projects' },
      { label: t.editChips, to: '/admin/projects?tab=categories' },
    ],
  },
};
