type EntryStatus = 'pending' | 'loading' | 'done' | 'failed';

export type WeightedEntry = {
  status: EntryStatus;
  progress: number;
  weight: number;
};

export function contribution(entry: WeightedEntry): number {
  if (entry.status === 'done' || entry.status === 'failed') return 1;
  if (entry.status === 'loading') return entry.progress;
  return 0;
}

export function percentFromEntries(entries: Iterable<WeightedEntry>): number {
  let sum = 0;
  let weightSum = 0;
  for (const entry of entries) {
    sum += contribution(entry) * entry.weight;
    weightSum += entry.weight;
  }
  if (weightSum === 0) return 0;
  return (sum / weightSum) * 100;
}