import type { SimpleIcon } from 'simple-icons';
import {
  siBlender,
  siCplusplus,
  siGit,
  siJavascript,
  siOpenjdk,
  siSharp,
  siJira,
  siLua,
  siNotion,
  siReact,
  siRider,
  siSupabase,
  siTypescript,
  siUnity,
  siUnrealengine,
} from 'simple-icons';

export type SkillCoinFace =
  | { kind: 'icon'; path: string }
  | { kind: 'letters'; text: string };

export type SkillIconInput = {
  name: string;
  icon: string | null;
  mark: string | null;
};

type IconEntry = { path: string };

function fromIcon(icon: SimpleIcon): IconEntry {
  return { path: icon.path };
}

/** Skill display name → Simple Icons entry (seed stack skills). */
const BY_NAME: Record<string, IconEntry> = {
  Blender: fromIcon(siBlender),
  Git: fromIcon(siGit),
  JavaScript: fromIcon(siJavascript),
  Jira: fromIcon(siJira),
  Java: fromIcon(siOpenjdk),
  'C#': fromIcon(siSharp),
  Lua: fromIcon(siLua),
  Notion: fromIcon(siNotion),
  React: fromIcon(siReact),
  Rider: fromIcon(siRider),
  Supabase: fromIcon(siSupabase),
  TypeScript: fromIcon(siTypescript),
  'C++': fromIcon(siCplusplus),
  'Modern C/C++': fromIcon(siCplusplus),
  Unity: fromIcon(siUnity),
  'Unreal Engine': fromIcon(siUnrealengine),
  Unreal: fromIcon(siUnrealengine),
};

/** Content `icon` slug → Simple Icons entry. */
const BY_SLUG: Record<string, IconEntry> = {
  blender: fromIcon(siBlender),
  git: fromIcon(siGit),
  javascript: fromIcon(siJavascript),
  jira: fromIcon(siJira),
  lua: fromIcon(siLua),
  notion: fromIcon(siNotion),
  react: fromIcon(siReact),
  rider: fromIcon(siRider),
  supabase: fromIcon(siSupabase),
  typescript: fromIcon(siTypescript),
  unity: fromIcon(siUnity),
  unrealengine: fromIcon(siUnrealengine),
};

function letterFallback(input: SkillIconInput): string {
  const source = (input.mark?.trim() || input.name.trim()).replace(/\s+/g, '');
  return source.slice(0, 2);
}

export function resolveSkillCoinFace(input: SkillIconInput): SkillCoinFace {
  const slug = input.icon?.trim().toLowerCase();
  if (slug) {
    const hit = BY_SLUG[slug];
    if (hit) return { kind: 'icon', ...hit };
  }
  const byName = BY_NAME[input.name];
  if (byName) return { kind: 'icon', ...byName };
  return { kind: 'letters', text: letterFallback(input) };
}