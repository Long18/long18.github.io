import type { StackCoinSkill } from './stack-data';

/** Seed stack chips (fixture copy); runtime coins come from the content snapshot. */
export const STACK_CHIP_SKILLS: StackCoinSkill[] = [
  { id: 'unity', name: 'Unity', group: 'engine', icon: null, mark: null },
  { id: 'unreal', name: 'Unreal', group: 'engine', icon: null, mark: null },
  { id: 'csharp', name: 'C#', group: 'language', icon: null, mark: 'C#' },
  { id: 'typescript', name: 'TypeScript', group: 'language', icon: 'typescript', mark: 'TS' },
  { id: 'react', name: 'React', group: 'language', icon: 'react', mark: null },
  { id: 'supabase', name: 'Supabase', group: 'tool', icon: 'supabase', mark: null },
  { id: 'vibecode', name: 'vIbEcOdE', group: 'tool', icon: null, mark: 'GPT' },
];

const BY_LABEL = new Map(STACK_CHIP_SKILLS.map((skill) => [skill.name, skill]));

export function skillForChipLabel(label: string): StackCoinSkill | undefined {
  return BY_LABEL.get(label.trim());
}