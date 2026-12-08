import { z } from 'zod';

import { isExperienceConsentGiven, subscribeConsent } from '../analytics/consent-gate';
import { onTrackEvent } from '../analytics/track';
import type { ResolvedProgression } from '../content/snapshot/snapshot-types';
import { awardsFor, totalXp, type GuestAward } from '../progression/guest-xp';
import { useXpStore } from '../store/xp-store';

const KEY = 'portfolio.xp:v1';

const storedSchema = z.array(
  z.object({ rule: z.string(), subject: z.string(), xp: z.number().int().positive(), day: z.string() }),
);

function readStored(): GuestAward[] {
  try {
    const parsed = storedSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function keep(awards: GuestAward[]): void {
  try {
    if (isExperienceConsentGiven()) localStorage.setItem(KEY, JSON.stringify(awards));
    else localStorage.removeItem(KEY);
  } catch {
    // private mode or storage full: XP lasts for this visit
  }
}

/** Drops the XP kept on this device, as deleting an account does. */
export function forgetGuestXp(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // no storage: nothing was kept
  }
  useXpStore.setState({ awards: [], total: 0, last: null });
}

/**
 * Counts guest XP from every tracked event (§ 6.3 of the progression doc). Awards stay on this device: in
 * `localStorage` while Experience consent is given, in memory otherwise. Runs after hydration, so the
 * prerendered pill and the first client render agree.
 */
export function attachGuestXp(progression: ResolvedProgression | null): () => void {
  if (!progression) return () => {};
  if (isExperienceConsentGiven()) {
    const stored = readStored();
    useXpStore.setState({ awards: stored, total: totalXp(stored) });
  }
  const stopTrack = onTrackEvent((event) => {
    const { awards, last } = useXpStore.getState();
    const earned = awardsFor(progression, awards, event, new Date().toISOString().slice(0, 10));
    if (earned.length === 0) return;
    const next = [...awards, ...earned];
    useXpStore.setState({
      awards: next,
      total: totalXp(next),
      last: { seq: (last?.seq ?? 0) + 1, xp: totalXp(earned), rule: earned[earned.length - 1]!.rule },
    });
    keep(next);
  });
  const stopConsent = subscribeConsent(() => keep(useXpStore.getState().awards));
  return () => {
    stopTrack();
    stopConsent();
  };
}
