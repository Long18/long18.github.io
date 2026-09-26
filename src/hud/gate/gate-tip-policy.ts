export const GATE_TIP_IDLE_MS = 4000;
export const GATE_TIP_SESSION_KEY = 'portfolio.tip.gate';
export const GATE_TIP_MAX_SHOWS = 3;

export type SessionStorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function readGateTipShowCount(storage: SessionStorageLike): number {
  try {
    const raw = storage.getItem(GATE_TIP_SESSION_KEY) ?? '0';
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return GATE_TIP_MAX_SHOWS;
  }
}

export function canShowGateTipAgain(count: number): boolean {
  return count < GATE_TIP_MAX_SHOWS;
}

export function recordGateTipShown(storage: SessionStorageLike): number {
  try {
    const next = readGateTipShowCount(storage) + 1;
    storage.setItem(GATE_TIP_SESSION_KEY, String(next));
    return next;
  } catch {
    return readGateTipShowCount(storage);
  }
}

export function gateTipGestureActive(
  holding: boolean,
  strokeDrawing: boolean,
): boolean {
  return holding || strokeDrawing;
}

export function shouldRunGateTipIdleTimer(
  opening: boolean,
  gateShown: boolean,
  holding: boolean,
  strokeDrawing: boolean,
  showCount: number,
  tipVisible: boolean,
): boolean {
  if (!opening || !gateShown) return false;
  if (gateTipGestureActive(holding, strokeDrawing)) return false;
  if (tipVisible) return false;
  return canShowGateTipAgain(showCount);
}