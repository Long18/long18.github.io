const FIRST_IDLE_MS = 1500;
const IDLE_MS = 3000;

export function idleHintKind(
  phase: 'loading' | 'gate' | 'running' | 'jumping',
  gateShown: boolean,
  stillMs: number,
  scrolled: boolean,
): 'scroll' | 'hold' | null {
  if (phase !== 'running' || gateShown) return null;
  const wait = scrolled ? IDLE_MS : FIRST_IDLE_MS;
  if (stillMs < wait) return null;
  return 'scroll';
}

export function gateSnapshotForPhase(
  phase: 'loading' | 'gate' | 'running' | 'jumping',
  gateShown: boolean,
  cover: string | null,
  holdProgress: number,
  holding: boolean,
  strokeAccepted: boolean,
) {
  const base = { holdProgress, holding, strokeAccepted };
  if (phase === 'gate') return { shown: true, ...base, cover: 'paper' as const };
  if (!gateShown) return null;
  return { shown: true, ...base, cover };
}