export const VISIT_TIP_MAX_SHOWS = 3;

export type SessionStorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function readVisitTipShowCount(
  storage: SessionStorageLike,
  sessionKey: string,
): number {
  try {
    const raw = storage.getItem(sessionKey) ?? '0';
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return VISIT_TIP_MAX_SHOWS;
  }
}

export function canShowVisitTipAgain(count: number): boolean {
  return count < VISIT_TIP_MAX_SHOWS;
}

export function recordVisitTipShown(
  storage: SessionStorageLike,
  sessionKey: string,
): number {
  try {
    const next = readVisitTipShowCount(storage, sessionKey) + 1;
    storage.setItem(sessionKey, String(next));
    return next;
  } catch {
    return readVisitTipShowCount(storage, sessionKey);
  }
}

export function readVisitTipUsed(
  storage: SessionStorageLike,
  usedKey: string,
): boolean {
  try {
    return storage.getItem(usedKey) === '1';
  } catch {
    return true;
  }
}

export function recordVisitTipControlUsed(
  storage: SessionStorageLike,
  usedKey: string,
): void {
  try {
    storage.setItem(usedKey, '1');
  } catch {
    // session storage unavailable
  }
}