import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import { stageCopy } from '../content/stage-copy';

const TIMELINE_ENTRY_KEYS = [
  '2025-now',
  '2024-2025',
  '2022-2024',
  '2018-2023',
] as const;

const SHIPPED_SLOTS = [
  { title: 'card-1-title', summary: 'card-1-summary' },
  { title: 'card-2-title', summary: 'card-2-summary' },
  { title: 'card-3-title', summary: 'card-3-summary' },
] as const;

export function parseStackChips(chips: string | undefined): string[] {
  if (!chips) return [];
  return chips
    .split('·')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function stackActiveChipCount(localProgress: number, total: number): number {
  if (localProgress < 0.25) return 0;
  if (localProgress >= 0.7) return total;
  const span = 0.45;
  const step = span / Math.max(total, 1);
  return Math.min(total, 1 + Math.floor((localProgress - 0.25) / step));
}

export function timelineActiveIndex(localProgress: number): number {
  if (localProgress < 0.1) return 0;
  if (localProgress >= 0.9) return TIMELINE_ENTRY_KEYS.length - 1;
  const idx = Math.floor((localProgress - 0.1) / 0.2);
  return Math.min(TIMELINE_ENTRY_KEYS.length - 1, Math.max(0, idx));
}

export function shippedEyebrow(copy: Record<string, string>, index: number): string {
  const template = copy.eyebrow ?? 'Game · Featured · N of 3';
  return template.replace('N', String(index + 1));
}

export function timelineEntries(
  snapshot: ContentSnapshot,
  stageId: string,
): { id: string; label: string }[] {
  const copy = stageCopy(snapshot, snapshot.locale, stageId);
  return TIMELINE_ENTRY_KEYS.map((key) => ({
    id: key,
    label: copy[key] ?? '',
  }));
}

export function shippedProjects(copy: Record<string, string>): {
  title: string;
  summary: string;
}[] {
  return SHIPPED_SLOTS.map((slot) => ({
    title: copy[slot.title] ?? '',
    summary: copy[slot.summary] ?? '',
  }));
}