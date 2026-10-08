export type SkillGroup = 'engine' | 'language' | 'tool';

export type StackCoinSkill = {
  id: string;
  name: string;
  group: SkillGroup;
  icon?: string | null;
  mark: string | null;
};

export type StackViewData = {
  coins: StackCoinSkill[];
};
