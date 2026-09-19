import { percentFromEntries, type WeightedEntry } from './loading-contribution';
import {
  DEFAULT_ENTRY_WEIGHT,
  DEFAULT_LOADING_GROUP,
  stageGroupId,
  type LoadingGroup,
  type RegisterOptions,
} from './loading-types';

export type LoadingSnapshot = {
  total: number;
  done: number;
  failed: number;
  percent: number;
};

type Entry = WeightedEntry & {
  group: LoadingGroup;
};

export type LoadingState = {
  register: (id: string, options?: RegisterOptions) => void;
  progress: (id: string, value: number) => void;
  done: (id: string) => void;
  fail: (id: string) => void;
  snapshot: () => LoadingSnapshot;
  groupProgress: (group: LoadingGroup) => number;
  stageReady: (stageId: string) => boolean;
  weightedProgress: () => number;
};

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function clampPercent(value: number): number {
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

function entriesInGroup(
  entries: Map<string, Entry>,
  group: LoadingGroup,
): WeightedEntry[] {
  const list: WeightedEntry[] = [];
  for (const entry of entries.values()) {
    if (entry.group === group) list.push(entry);
  }
  return list;
}

export function createLoadingState(): LoadingState {
  const entries = new Map<string, Entry>();

  const register = (id: string, options?: RegisterOptions): void => {
    if (entries.has(id)) return;
    entries.set(id, {
      status: 'pending',
      progress: 0,
      weight: options?.weight ?? DEFAULT_ENTRY_WEIGHT,
      group: options?.group ?? DEFAULT_LOADING_GROUP,
    });
  };

  const progress = (id: string, value: number): void => {
    const entry = entries.get(id);
    if (!entry || entry.status === 'done' || entry.status === 'failed') return;
    entry.status = 'loading';
    entry.progress = clamp01(value);
  };

  const done = (id: string): void => {
    const entry = entries.get(id);
    if (!entry || entry.status === 'done' || entry.status === 'failed') return;
    entry.status = 'done';
    entry.progress = 1;
  };

  const fail = (id: string): void => {
    const entry = entries.get(id);
    if (!entry || entry.status === 'done' || entry.status === 'failed') return;
    entry.status = 'failed';
  };

  const snapshot = (): LoadingSnapshot => {
    let doneCount = 0;
    let failedCount = 0;

    for (const entry of entries.values()) {
      if (entry.status === 'done') doneCount += 1;
      if (entry.status === 'failed') failedCount += 1;
    }

    const total = entries.size;
    const rawPercent = percentFromEntries(entries.values());

    return {
      total,
      done: doneCount,
      failed: failedCount,
      percent: clampPercent(rawPercent),
    };
  };

  const groupProgress = (group: LoadingGroup): number => {
    const grouped = entriesInGroup(entries, group);
    if (grouped.length === 0) return 100;
    return clampPercent(percentFromEntries(grouped));
  };

  const stageReady = (stageId: string): boolean =>
    groupProgress(stageGroupId(stageId)) >= 100;

  const weightedProgress = (): number =>
    clampPercent(percentFromEntries(entries.values()));

  return {
    register,
    progress,
    done,
    fail,
    snapshot,
    groupProgress,
    stageReady,
    weightedProgress,
  };
}