import type { ArchiveReplacement } from './archive-profile-map.mjs';

export function stringDepth(text: string, index: number): number;

export function substituteArchive(
  text: string,
  kind: 'html' | 'js' | 'json',
  replacements: ArchiveReplacement[],
): { text: string; count: number };
