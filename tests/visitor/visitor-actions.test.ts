import { beforeEach, describe, expect, it, vi } from 'vitest';

const track = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock('../../src/analytics/track', () => ({ trackEvent: track.trackEvent, onTrackEvent: () => () => {} }));

import { clearConsentState, isExperienceConsentGiven, resetConsentCacheForTests } from '../../src/analytics/consent-gate';
import { takeSignInMark } from '../../src/visitor/sign-in-mark';
import type { VisitorAuthApi } from '../../src/visitor/visitor-auth-api';
import { deleteVisitorAccount, sendSignInLink, signInWithProvider } from '../../src/visitor/visitor-actions';
import { useXpStore } from '../../src/store/xp-store';

function api(over: Partial<VisitorAuthApi> = {}): VisitorAuthApi {
  return {
    onChange: () => () => {},
    readProfile: async () => null,
    sendLink: vi.fn(async () => undefined),
    oauth: vi.fn(async () => undefined),
    signOut: vi.fn(async () => undefined),
    readAwards: async () => [],
    deleteAccount: vi.fn(async () => undefined),
    ...over,
  };
}

beforeEach(() => {
  localStorage.clear();
  clearConsentState();
  resetConsentCacheForTests();
  track.trackEvent.mockClear();
});

describe('visitor sign-in actions', () => {
  it('sends the link back to this page and marks the sign-in as started', async () => {
    const a = api();
    await sendSignInLink(async () => a, ' player@example.test ', { keepXp: false, redirectTo: 'https://site.test/about/' });
    expect(a.sendLink).toHaveBeenCalledWith('player@example.test', 'https://site.test/about/');
    expect(track.trackEvent).toHaveBeenCalledWith({ event_name: 'auth_signin_started', event_category: 'auth', properties: { method: 'email' } });
    expect(isExperienceConsentGiven()).toBe(false);
    expect(takeSignInMark()).toBe(true);
  });

  it('turns Experience tracking on only when the visitor ticks keep my XP', async () => {
    await sendSignInLink(async () => api(), 'player@example.test', { keepXp: true, redirectTo: '/' });
    expect(isExperienceConsentGiven()).toBe(true);
  });

  it('reports a failed sign-in and leaves no mark', async () => {
    const a = api({ oauth: vi.fn(async () => Promise.reject(new Error('provider off'))) });
    await expect(signInWithProvider(async () => a, 'github', { keepXp: false, redirectTo: '/' })).rejects.toThrow('provider off');
    expect(track.trackEvent).toHaveBeenLastCalledWith({ event_name: 'auth_signin_failed', event_category: 'auth', properties: { method: 'github' } });
    expect(takeSignInMark()).toBe(false);
  });

  it('refuses without a configured client', async () => {
    await expect(sendSignInLink(async () => null, 'player@example.test', { keepXp: false, redirectTo: '/' })).rejects.toThrow();
  });

  it('deletes the account and forgets the XP kept on this device', async () => {
    const a = api();
    localStorage.setItem('portfolio.xp:v1', '[{"rule":"gate_passed","subject":"once","xp":10,"day":"2026-12-08"}]');
    useXpStore.setState({ awards: [{ rule: 'gate_passed', subject: 'once', xp: 10, day: '2026-12-08' }], total: 10 });
    await deleteVisitorAccount(async () => a);
    expect(a.deleteAccount).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('portfolio.xp:v1')).toBeNull();
    expect(useXpStore.getState()).toMatchObject({ awards: [], total: 0 });
  });

  it('keeps the device XP when deletion fails', async () => {
    const a = api({ deleteAccount: vi.fn(async () => Promise.reject(new Error('owner_cannot_delete'))) });
    useXpStore.setState({ awards: [], total: 10 });
    await expect(deleteVisitorAccount(async () => a)).rejects.toThrow('owner_cannot_delete');
    expect(useXpStore.getState().total).toBe(10);
    await expect(deleteVisitorAccount(async () => null)).rejects.toThrow();
  });
});
