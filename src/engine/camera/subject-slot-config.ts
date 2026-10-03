export type SubjectSlotAnchor = 'right' | 'left' | 'low' | 'full' | 'center';
export type SubjectSlotSize = 'ring' | 'default';

export type SubjectSlotSpec = {
  anchor: SubjectSlotAnchor;
  size?: SubjectSlotSize;
};

/** Outline anchors from Port `prototypes/screens/stage-*.html` and gate. */
export const SUBJECT_SLOT_BY_STAGE: Record<string, SubjectSlotSpec> = {
  'press-start': { anchor: 'center', size: 'ring' },
  player: { anchor: 'right' },
  shipped: { anchor: 'left' },
  stack: { anchor: 'right' },
  timeline: { anchor: 'right' },
  explore: { anchor: 'full' },
};

export function subjectSlotForStage(stageId: string): SubjectSlotSpec {
  return SUBJECT_SLOT_BY_STAGE[stageId] ?? { anchor: 'right' };
}