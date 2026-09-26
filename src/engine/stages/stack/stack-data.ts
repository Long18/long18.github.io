export type SkillGroup = 'engine' | 'language' | 'tool';

export type StackCoinSkill = {
  id: string;
  name: string;
  group: SkillGroup;
  icon?: string | null;
  mark: string | null;
};

/** Minimal coin list for unit tests (full list comes from snapshot at runtime). */
export const stackTestCoins: StackCoinSkill[] = [
  { id: 'unity', name: 'Unity', group: 'engine', icon: null, mark: null },
  { id: 'typescript', name: 'TypeScript', group: 'language', icon: 'typescript', mark: 'TS' },
];