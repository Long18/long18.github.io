export type LoadingSnapshot = {
  total: number;
  done: number;
  failed: number;
  percent: number;
};

type EntryStatus = 'pending' | 'loading' | 'done' | 'failed';

type Entry = {
  status: EntryStatus;
  progress: number;
};

export type LoadingState = {
  register: (id: string) => void;
  progress: (id: string, value: number) => void;
  done: (id: string) => void;
  fail: (id: string) => void;
  snapshot: () => LoadingSnapshot;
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

function contribution(entry: Entry): number {
  if (entry.status === 'done' || entry.status === 'failed') return 1;
  if (entry.status === 'loading') return entry.progress;
  return 0;
}

export function createLoadingState(): LoadingState {
  const entries = new Map<string, Entry>();

  const register = (id: string): void => {
    if (entries.has(id)) return;
    entries.set(id, { status: 'pending', progress: 0 });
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
    let sum = 0;

    for (const entry of entries.values()) {
      if (entry.status === 'done') doneCount += 1;
      if (entry.status === 'failed') failedCount += 1;
      sum += contribution(entry);
    }

    const total = entries.size;
    const rawPercent = total === 0 ? 0 : (sum / total) * 100;

    return {
      total,
      done: doneCount,
      failed: failedCount,
      percent: clampPercent(rawPercent),
    };
  };

  return { register, progress, done, fail, snapshot };
}