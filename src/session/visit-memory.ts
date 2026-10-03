export const VISIT_MEMORY_KEY = 'portfolio.visit';

export type VisitMemory = {
  lastStage: string;
  muted: boolean;
};

export type SessionStorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function parseVisitMemory(raw: string): VisitMemory | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const record = value as Record<string, unknown>;
    if (typeof record.lastStage !== 'string' || !record.lastStage) return null;
    if (typeof record.muted !== 'boolean') return null;
    return { lastStage: record.lastStage, muted: record.muted };
  } catch {
    return null;
  }
}

export function readVisitMemory(storage: SessionStorageLike): VisitMemory | null {
  try {
    const raw = storage.getItem(VISIT_MEMORY_KEY);
    if (!raw) return null;
    return parseVisitMemory(raw);
  } catch {
    return null;
  }
}

export function writeVisitMemory(
  storage: SessionStorageLike,
  memory: VisitMemory,
): void {
  try {
    storage.setItem(VISIT_MEMORY_KEY, JSON.stringify(memory));
  } catch {
    /* storage unavailable */
  }
}