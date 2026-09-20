export type SkillGroup = 'engine' | 'language' | 'tool';

export type StackCoinSkill = {
  id: string;
  name: string;
  group: SkillGroup;
  mark: string | null;
};

/** Minimal coin list for unit tests (full list comes from snapshot at runtime). */
export const stackTestCoins: StackCoinSkill[] = [
  { id: 'unity', name: 'Unity', group: 'engine', mark: null },
  { id: 'typescript', name: 'TypeScript', group: 'language', mark: 'TS' },
];